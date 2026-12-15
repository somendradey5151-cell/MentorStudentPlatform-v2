from pycrdt.websocket.websocket_server import WebsocketServer
from pycrdt.websocket.asgi_server import ASGIServer
from app.rooms import reject_editor

# Create the WebSocket server
websocket_server = WebsocketServer()

# Create the ASGI application
collaboration_app = ASGIServer(websocket_server, on_connect=reject_editor)