import { GradeTypes, makeCmdTest } from 'gradescope-lib';


const PRJ_ID = process.env['PRJ_ID'];
const SOL_DIR = `${PRJ_ID}-sol`;

// cwd = /autograder/submission which is owned by student
// ./tmp exists


const CMD = `
  echo "NOP: no build necessary."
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



  
