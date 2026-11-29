import subprocess
import time
import sys

def main():
    while True:
        print("Starting resilient localtunnel for vestora-iitb-live on port 8000...", flush=True)
        try:
            # Run localtunnel with clean active subdomain
            proc = subprocess.Popen(
                ["npx.cmd" if sys.platform == "win32" else "npx", "localtunnel", "--port", "8000", "--subdomain", "vestora-iitb-live"],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True
            )
            for line in iter(proc.stdout.readline, ""):
                print(line, end="", flush=True)
            proc.wait()
        except Exception as err:
            print(f"Localtunnel error: {err}", flush=True)
        print("Localtunnel disconnected. Restarting in 3 seconds...", flush=True)
        time.sleep(3)

if __name__ == "__main__":
    main()
