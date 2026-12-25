// 이 PC에서 쓰는 키 파일 자리. 공개 저장소에 섞이지 않게 이 폴더 바깥(사용자 폴더)에 둔다.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const KEY_FILE = join(homedir(), '.mz-homework-key');
export const readKey = () => process.env.GENRANK_API_KEY || (existsSync(KEY_FILE) ? readFileSync(KEY_FILE, 'utf8').trim() : '');
