"""Rebuild the offline classic-script wrapper from a local Three.js r169 npm archive."""
from pathlib import Path
import tarfile, hashlib, base64, sys
root=Path(__file__).resolve().parent.parent/'vendor'
p=Path(sys.argv[1])
actual='sha512-'+base64.b64encode(hashlib.sha512(p.read_bytes()).digest()).decode()
if actual!=(root/'npm-integrity.txt').read_text().strip(): raise ValueError("npm artifact mismatch")
with tarfile.open(p) as t:
    code=t.extractfile('package/build/three.module.min.js').read().decode()
    license=t.extractfile('package/LICENSE').read()
body,names=code.rsplit('export{',1)
exports=[]
for item in names.split('}',1)[0].split(','):
    alias,_,name=item.partition(' as ')
    exports.append((name or alias)+':'+alias)
(root/'three-169.js').write_bytes(("globalThis.THREE=(()=>{'use strict';\n"+body+"return {"+','.join(exports)+"};})();\n").encode())
(root/'THREE-LICENSE.txt').write_bytes(license)
print('r169 verified, exported names:',len(exports))
