import { GradeTypes, makeNodeTestSuite } from 'gradescope-lib';

// cwd = prj1-sol directory in student submit directory


const SUITE_OPTS = {
  abortOnFail: false,
  visibility: 'visible' as GradeTypes.Visibility,
  name: 'All Provided Tests',
  timeoutMillis: 60_000,
  max_score: 0,
};

function makeTestSuite() {
  const projectBaseDir = '.';
  const testPath = 'dist/test/unchanged-tst-chat.js';
  return makeNodeTestSuite(projectBaseDir, testPath, SUITE_OPTS);
}

const TEST_SUITE = makeTestSuite();

export default TEST_SUITE;



  



  


  
