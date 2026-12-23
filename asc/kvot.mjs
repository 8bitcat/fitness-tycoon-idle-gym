// Hur mycket som är kvar av timkvoten hos App Store Connect (ett anrop).   node asc/kvot.mjs
import fs from 'fs'; import crypto from 'crypto';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', key = fs.readFileSync(`C:/Users/palss/Downloads/AuthKey_${KID}.p8`, 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), n = Math.floor(Date.now() / 1000);
const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n - 60, exp: n + 600, aud: 'appstoreconnect-v1' });
const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps/6850289725/appStoreVersions?limit=5&fields[appStoreVersions]=versionString,appStoreState', { signal: AbortSignal.timeout(40000), headers: { Authorization: `Bearer ${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}` } });
console.log(new Date().toLocaleTimeString('sv-SE'), r.status, r.headers.get('x-rate-limit')); const j = await r.json(); for (const v of j.data || []) console.log(v.attributes.versionString, v.attributes.appStoreState);
