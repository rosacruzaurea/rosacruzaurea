import fs from 'node:fs';import {accountSourceHash} from '../../tools/account-page.mjs';
fs.writeFileSync('dist/.source-hash',accountSourceHash(process.cwd())+'\n');
