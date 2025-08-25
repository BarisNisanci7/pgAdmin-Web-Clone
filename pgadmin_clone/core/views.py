import json
import sqlite3
from django.conf import settings
from django.http import JsonResponse, HttpResponseBadRequest
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt


def _get_conn_cursor():
    conn = sqlite3.connect(settings.DATABASES['default']['NAME'])
    return conn, conn.cursor()


def index(request):
    """
    This view handles:
    1. GET requests: Display the page with table list and selected table info
    2. POST requests: Execute SQL queries and show results
    """
    
    # Initialize context variables
    context = {
        'table_list': [],
        'selected_table': None,
        'selected_table_columns': [],
        'error': None,
        'result': [],
        'columns': [],
    }
    
    try:
        # tables for sidebar
        conn, cur = _get_conn_cursor()
        cur.execute("""
            SELECT name 
            FROM sqlite_master 
            WHERE type='table' AND name NOT LIKE 'sqlite_%'
            ORDER BY name;
        """)
        context['table_list'] = [row[0] for row in cur.fetchall()]
        cur.close()
        conn.close()
        
    except Exception as e:
        context['error'] = f"Error fetching tables: {str(e)}"
    
    # Handle table
    selected_table = request.GET.get('table')
    if selected_table:
        context['selected_table'] = selected_table
        try:
            conn, cur = _get_conn_cursor()
            cur.execute(f"PRAGMA table_info({selected_table});")
            columns_info = cur.fetchall()
            context['selected_table_columns'] = [
                {
                    'name': row[1],      # column name
                    'type': row[2],      # column type
                    'pk': bool(row[5])   # is primary key
                }
                for row in columns_info
            ]
            cur.close()
            conn.close()
            
        except Exception as e:
            context['error'] = f"Error fetching table info: {str(e)}"
    
    if request.method == 'POST':
        sql_query = request.POST.get('sql_query', '').strip()
        
        if not sql_query:
            context['error'] = "Please enter a SQL query"
        else:
            try:
                conn, cur = _get_conn_cursor()
                cur.execute(sql_query)
                
                if cur.description:
                    context['columns'] = [desc[0] for desc in cur.description]
                    context['result'] = cur.fetchall()
                else:
                    rowcount = cur.rowcount
                    context['result'] = [[f"Query executed successfully. {rowcount} rows affected."]]
                    context['columns'] = ["Result"]
                
                conn.commit()
                cur.close()
                conn.close()
                
            except Exception as e:
                context['error'] = f"SQL Error: {str(e)}"
    
    return render(request, 'index.html', context)

def api_tables(request):
    if request.method != 'GET':
        return HttpResponseBadRequest('GET required')
    try:
        conn, cur = _get_conn_cursor()
        cur.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type='table' AND name NOT LIKE 'sqlite_%'
            ORDER BY name;
        """)
        tables = [r[0] for r in cur.fetchall()]
        cur.close(); conn.close()
        return JsonResponse({"tables": tables})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

def api_table_columns(request, table_name: str):
    if request.method != 'GET':
        return HttpResponseBadRequest('GET required')
    try:
        conn, cur = _get_conn_cursor()
        cur.execute(f"PRAGMA table_info({table_name});")
        cols = [{"name": r[1], "type": r[2], "pk": bool(r[5])} for r in cur.fetchall()]
        cur.close(); conn.close()
        return JsonResponse({"table": table_name, "columns": cols})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
def api_execute_query(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('POST required')
    try:
        body = json.loads(request.body.decode('utf-8'))
        sql = body.get('sql')
        if not sql or not isinstance(sql, str):
            return HttpResponseBadRequest('Missing sql')

        conn, cur = _get_conn_cursor()
        cur.execute(sql)

        columns, rows = [], []
        if cur.description is not None:
            columns = [d[0] for d in cur.description]
            rows = cur.fetchall()

        conn.commit()
        cur.close(); conn.close()

        return JsonResponse({"columns": columns, "rows": rows})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=400)