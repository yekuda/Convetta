#!/usr/bin/env python3
"""Exercise the built image without host ports, production secrets, or outbound network."""
import subprocess
import sys
import uuid

PORT = 8787
ENV = {}
CHECK = "await status('/',200);await status('/en/',200);const r=await fetch(base+'/api/convert?format=gif',{method:'POST',headers:{'content-type':'application/octet-stream'},body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP438AAAAQBAYDFKhhdAAAAAElFTkSuQmCC','base64')});const b=Buffer.from(await r.arrayBuffer());if(!r.ok||!b.subarray(0,3).equals(Buffer.from('GIF')))throw Error('real GIF conversion failed');"

def run(args, timeout=45):
    result = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    if result.returncode:
        raise RuntimeError('Image smoke command failed: ' + result.stderr[-2000:])
    return result.stdout

def main():
    if len(sys.argv) != 2:
        raise SystemExit('Usage: candidate-smoke.py IMAGE')
    name = 'candidate-smoke-' + uuid.uuid4().hex[:12]
    command = ['docker', 'run', '-d', '--name', name, '--network', 'none',
               '--memory', '512m', '--cpus', '1', '--pids-limit', '128']
    for key, value in ENV.items():
        command.extend(['-e', key + '=' + value])
    command.append(sys.argv[1])
    try:
        run(command)
        script = """
const base='http://127.0.0.1:8787';
let ready=false;
for(let i=0;i<30;i++){try{const r=await fetch(base+'/');if(r.status===200){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,500))}
if(!ready)throw Error('application did not become ready');
async function status(path,expected,options){const r=await fetch(base+path,{...options,redirect:'manual'});if(r.status!==expected)throw Error(path+': expected '+expected+', got '+r.status);return r}
""" + CHECK
        run(['docker', 'exec', name, 'node', '--input-type=module', '-e', script])
        print('Exact-image smoke checks passed (network none, no host ports).')
    finally:
        subprocess.run(['docker', 'rm', '-f', name], capture_output=True)

if __name__ == '__main__':
    main()
