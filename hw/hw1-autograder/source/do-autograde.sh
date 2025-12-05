#!/usr/bin/sh

#cwd = /autograder

SRC=`pwd`/source

cd submission

SRC=$SRC PRJ_ID="hw1" PRJ_NAME='Homework 1 Immutable Functions' \
	 node $SRC/project/dist/index.js  $SRC/project/dist/grading/*.js

