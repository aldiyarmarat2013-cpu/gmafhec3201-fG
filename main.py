
import os
import subprocess
import sys
import time
import webbrowser

try:
    import colorama
    from colorama import Fore, Style
    colorama.init()
except ImportError:
    Fore = Style = type("", (), {"__getattr__": lambda *a: ""})()

def run():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(base_dir)

    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"

    print(f"{Fore.CYAN if hasattr(Fore, 'CYAN') else ''}OSINT Workspace v2.0{Style.RESET_ALL if hasattr(Style, 'RESET_ALL') else ''}")
    print("Проверка зависимостей...")

    if not os.path.exists("node_modules"):
        print("Установка зависимостей (npm install)...")
        try:
            subprocess.check_call([npm_cmd, "install"])
        except (subprocess.CalledProcessError, FileNotFoundError) as e:
            print(f"Ошибка: {e}")
            print("Установите Node.js с https://nodejs.org")
            sys.exit(1)

    print("\nОткройте в браузере: http://localhost:5000\n")
    try:
        proc = subprocess.Popen([npm_cmd, "run", "dev"])
        time.sleep(1)
        webbrowser.open("http://localhost:5000")
        proc.wait()
    except FileNotFoundError:
        print("npm не найден. Установите Node.js.")
        sys.exit(1)
    except KeyboardInterrupt:
        proc.terminate()
        print("\nОстановка.")


if __name__ == "__main__":
    run()
