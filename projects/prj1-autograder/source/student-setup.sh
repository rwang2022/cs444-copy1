#!/usr/bin/env bash

# Initialize student directory:
#
# Install packages in home directory
# Install project files independent of student submission.

iCOURSE=i444

# to find files to copy
SRC=/autograder/source

# expect cwd is student home dir, HOME set to student home directory
echo "student-setup.sh: cwd=`pwd`, SRC=$SRC and HOME=$HOME"

mkdir -p tmp

## install nodejs within $HOME
## get nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh \
    | bash

export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"  # This loads nvm
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"

## install current version of node
nvm install 24

## install typescript under node global ($HOME above)
npm install -g typescript
npm install -g ts-node

##install bun
curl -fsSL https://bun.sh/install | bash

## install rust within $HOME
#curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
#
#. $HOME/.cargo/env

cp -r $SRC/grading-lib .
(cd grading-lib; npm ci; npm run build)

cp $SRC/project-files/setup-env.sh .


mkdir -p $iCOURSE/submit

# install project specific files independent of student submission

npm install -g junit2json

