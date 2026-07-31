import sys
from pathlib import Path

# Add server directory to Python path
sys.path.append(str(Path(__file__).parent.parent / "server"))

from main import app
