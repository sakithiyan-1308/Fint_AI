from backend.routers.auth_router import router as auth_router
import sys

# Set encoding to utf-8
sys.stdout.reconfigure(encoding='utf-8')

print(f"Auth Router prefix: {auth_router.prefix}")
print("Auth Router routes:")
for route in auth_router.routes:
    methods = getattr(route, "methods", "N/A")
    print(f"  {methods} {route.path}")
