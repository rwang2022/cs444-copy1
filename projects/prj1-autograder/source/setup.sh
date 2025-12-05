#!/usr/bin/env bash

# install general system-wide dependencies

apt-get install -y apt-utils

apt-get install -y curl

apt-get install -y jq

apt-get install -y software-properties-common

apt-get install -y emacs

# install project specific system-wide dependencies

SRC=/autograder/source

# student set up
# create student
adduser --gecos '' --disabled-password student

# login as student and setup student home directory
su --login --command=$SRC/student-setup.sh student


