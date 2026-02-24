from backend.main import app
import sys

# Set encoding to utf-8
sys.stdout.reconfigure(encoding='utf-8')

for route in app.routes:
    methods = getattr(route, "methods", "N/A")
    print(f"{list(methods) if isinstance(methods, set) else methods} {route.path}")
