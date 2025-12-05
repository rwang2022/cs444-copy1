import { GradeTypes, makePathTest } from 'gradescope-lib';

//cwd == PRJ_DIR

function test(path: string, mustExist = true) {
  const neg = mustExist ? '' : ' does not';
  const name = `check ${path}${neg} exists`;
  return makePathTest(path, { name, isForbidden: !mustExist });
}


const TESTS = [
  test('package.json'),
  test('package-lock.json'),
  test('tsconfig.json'),
  test('README'),
  test('vm.png'),
  test('node_modules', false),
  test('dist', false),
];



const SUITE_OPTS: GradeTypes.TestSuiteOpts = {
  abortOnFail: true,
  visibility: 'visible',
  name: 'Path Tests',
};
export default new GradeTypes.TestSuite(TESTS, SUITE_OPTS);



  
