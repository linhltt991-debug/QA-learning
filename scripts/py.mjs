// Chạy Python cho npm script, ưu tiên môi trường ảo .venv của repo.
//   node scripts/py.mjs --setup            tạo .venv (nếu chưa có) và cài requirements.txt
//   node scripts/py.mjs <script.py> [...]  chạy script bằng Python của .venv
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const VENV_PYTHON = process.platform === 'win32' ? join('.venv', 'Scripts', 'python.exe') : join('.venv', 'bin', 'python');
const env = { ...process.env, PYTHONIOENCODING: 'utf-8' };

function run(cmd, args) {
  const result = spawnSync(cmd, args, { stdio: 'inherit', env });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

/** Python hệ thống: `py -3` (Windows launcher), `python3`, rồi `python`. */
function systemPython() {
  const candidates = [['py', ['-3']], ['python3', []], ['python', []]];
  const found = candidates.find(([cmd, pre]) => spawnSync(cmd, [...pre, '--version'], { stdio: 'ignore' }).status === 0);
  if (!found) {
    console.error('Không tìm thấy Python 3.9+. Windows: winget install Python.Python.3.12 · macOS: brew install python');
    process.exit(1);
  }
  return found;
}

const args = process.argv.slice(2);

if (args[0] === '--setup') {
  if (!existsSync(VENV_PYTHON)) {
    const [cmd, pre] = systemPython();
    console.log('Tạo môi trường ảo .venv ...');
    run(cmd, [...pre, '-m', 'venv', '.venv']);
  }
  run(VENV_PYTHON, ['-m', 'pip', 'install', '--disable-pip-version-check', '-q', '-r', 'requirements.txt']);
  run(VENV_PYTHON, ['-c', 'import openpyxl, yaml, sys; print(f"✓ .venv sẵn sàng: Python {sys.version.split()[0]}, openpyxl {openpyxl.__version__}, PyYAML {yaml.__version__}")']);
} else if (existsSync(VENV_PYTHON)) {
  run(VENV_PYTHON, args);
} else {
  console.error('Chưa có .venv — chạy "npm run tc:setup" trước.');
  process.exit(1);
}
