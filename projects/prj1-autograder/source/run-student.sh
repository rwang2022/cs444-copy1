#!/usr/bin/sh

SRC=/autograder/source

# expect cwd is student home dir, HOME set to student home directory
# and SRC set to autograder source directory.
echo "student-setup.sh: cwd=`pwd`, SRC=$SRC and HOME=$HOME"

iCOURSE=i444

PRJ_ID=prj1
PRJ_NAME='Project 1'

PRJ_DIR=$HOME/$iCOURSE/submit/$PRJ_ID-sol

GRADING_LIB=/home/student/grading-lib

. $HOME/setup-env.sh

# verify versions:
echo "node version: `node --version`"
echo "bun version: `bun --version`"
#rustc --version

cd $PRJ_DIR
PRJ_ID="$PRJ_ID" PRJ_NAME="$PRJ_NAME" PRJ_DIR="$PRJ_DIR"  \
   node $GRADING_LIB/dist/index.js  $GRADING_LIB/dist/grading/*.js

