import os
import subprocess
import sys

def main():
    print("Starting OSINT Workspace v2.0...")
    # The actual application runs via the 'Start application' workflow (npm run dev)
    # This script acts as a bridge to start the Node.js backend and Vite frontend
    try:
        subprocess.run(["npm", "run", "dev"], check=True)
    except KeyboardInterrupt:
        print("\nStopping OSINT Workspace...")
    except Exception as e:
        print(f"Error starting application: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
