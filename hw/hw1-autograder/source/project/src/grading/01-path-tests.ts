import { GradeTypes, makePathTest } from 'gradescope-lib';

function test(path: string, mustExist = true) {
  const neg = mustExist ? '' : ' does not';
  const name = `check ${path}${neg} exists`;
  return makePathTest(path, { name, isForbidden: !mustExist });
}

const PRJ_ID = process.env['PRJ_ID'];
const SOL_DIR = `${PRJ_ID}-sol`;

const TESTS = [
  test(`${SOL_DIR}/hw1-sol.ts`),
  test(`${SOL_DIR}/hw1-tests.ts`, false),
];



const SUITE_OPTS: GradeTypes.TestSuiteOpts = {
  abortOnFail: true,
  visibility: 'visible',
  name: 'Path Tests',
};
export default new GradeTypes.TestSuite(TESTS, SUITE_OPTS);



  
