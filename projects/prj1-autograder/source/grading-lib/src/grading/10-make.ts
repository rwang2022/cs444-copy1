import { GradeTypes, makeCmdTest } from 'gradescope-lib';

//cwd == PRJ_DIR


const CMD = `
  npm ci; 
  npm run build
`;
const TESTS = [
  makeCmdTest(CMD, {name: 'Build', /*okOnSignal: true,*/ }),
];



const SUITE_OPTS: GradeTypes.TestSuiteOpts = {
  abortOnFail: true,
  visibility: 'visible',
  name: 'Make Tests',
  timeoutMillis: 60_000,
};
export default new GradeTypes.TestSuite(TESTS, SUITE_OPTS);



  
