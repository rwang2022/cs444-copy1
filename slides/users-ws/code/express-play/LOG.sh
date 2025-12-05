# run server in background
$ ./index.mjs &
[1] 650457   #bash prints background process PID
$ listening on port 6789

# use curl to access server:
# -s makes curl silent without progress indicators
# -D - outputs response headers on stdout
# note that output is text, but Content-Type is text/html
$ curl -s -D - http://localhost:6789/reqDetails
logged request /reqDetails
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/html; charset=utf-8
Content-Length: 81
ETag: W/"51-FFDNSUCZ3ppQWzbx8ID2qYtevWQ"
Date: Sat, 11 Jul 2020 19:59:31 GMT
Connection: keep-alive

hostname=localhost
ip=::ffff:127.0.0.1
protocol=http
method=GET
path=/reqDetails

# handler for this url sends correct Content-Type of text/plain
$ curl -s -D - http://localhost:6789/reqDetailsText
logged request /reqDetailsText
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 85
ETag: W/"55-yVBfJ5Rih0mTvRixKkRnAG3WKQg"
Date: Sat, 11 Jul 2020 19:59:40 GMT
Connection: keep-alive

hostname=localhost
ip=::ffff:127.0.0.1
protocol=http
method=GET
path=/reqDetailsText

# query params available via req.query.
# we are piping stdout into JSON pretty-printer (using 'jq .')
# since stdout is going to jq, we write headers on
# stderr using -D /dev/stderr.
$ curl -s -D /dev/stderr http://localhost:6789/queryParams?id=1234 | jq . 
logged request /queryParams?id=1234
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 17
ETag: W/"11-fyLOkwBR/T8WOBf6Auplx8YtOrg"
Date: Sat, 11 Jul 2020 20:02:39 GMT
Connection: keep-alive

{
   "result" : "1234"
}

# different value for query param
$ curl -s -D /dev/stderr http://localhost:6789/queryParams?id=bart | jq . 
logged request /queryParams?id=bart
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 17
ETag: W/"11-epjzX5pOM+kfJUehLGSo3NcN3o4"
Date: Sat, 11 Jul 2020 20:02:48 GMT
Connection: keep-alive

{
   "result" : "bart"
}

# "variables" in routes can be extracted using req.params.
$ curl -s -D /dev/stderr http://localhost:6789/routeParams/homer | jq . 
logged request /routeParams/homer
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 18
ETag: W/"12-k8keydPNbz1o11SVpFZtPGXD3Lw"
Date: Sat, 11 Jul 2020 20:01:12 GMT
Connection: keep-alive

{
   "result" : "homer"
}

# same handler used for a different route with different route param.
$ curl -s -D /dev/stderr http://localhost:6789/routeParams/1234 | jq . 
logged request /routeParams/1234
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 17
ETag: W/"11-fyLOkwBR/T8WOBf6Auplx8YtOrg"
Date: Sat, 11 Jul 2020 20:01:31 GMT
Connection: keep-alive

{
   "result" : "1234"
}

#JSON request body as typical for web services
#-H used to make curl send Content-Type header
#-d used to specify request body (in this case, a JSON body)
$ curl -X POST -s -D /dev/stderr \
       -d '{"a": 22, "b": 33, "xx": 44}' \
       -H 'Content-Type: application/json' \
    http://localhost:6789/json | jq .
logged request /json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 34
ETag: W/"22-fgtLQM+W4xFDc6CrfFAajZoxdQE"
Date: Tue, 14 Jul 2020 17:53:15 GMT
Connection: keep-alive

{
   "result" : {
      "a" : 22,
      "b" : 33,
      "xx" : 44
   }
}

# Note the importance of correctly specifying the `Content-Type`
# header.  If we omit it, we get an empty JSON object when attempting
# to parse the body.
$ curl -X POST -s -D /dev/stderr \
       -d '{"a": 22, "b": 33, "xx": 44}' \
    http://localhost:6789/json | jq .
logged request /json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 13
ETag: W/"d-MoNXnKuD0ORPMCkqEFx5iouAPNo"
Date: Thu, 16 Oct 2025 18:37:24 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
   "result" : {}
}

# url-encoded POST body
# -d specifies data which in this case is the url-encoded body.
$ curl -X POST -s -D /dev/stderr -d 'a=22&b=33&c=44' \
        http://localhost:6789/urlEncodedBody | jq . 
logged request /urlEncodedBody
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 39
ETag: W/"27-WQYTY5RpFNHgR8p4DEZFwt+0bJY"
Date: Sat, 11 Jul 2020 20:05:50 GMT
Connection: keep-alive

{
   "result" : {
      "a" : "22",
      "b" : "33",
      "c" : "44"
   }
}

# url-encoded params are simply flat name=value pairs
$ curl -X POST -s -D /dev/stderr -d 'a=22&x[b]=33&x[c]=44' \
    http://localhost:6789/urlEncodedBody | jq . 
logged request /urlEncodedBody
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 45
ETag: W/"2d-+AGJU7kCcd/pCidMcmfDZV9M34U"
Date: Sat, 11 Jul 2020 20:06:35 GMT
Connection: keep-alive

{
   "result" : {
      "a" : "22",
      "x[b]" : "33",
      "x[c]" : "44"
   }
}

# by specifying extended true, flat incoming params parsed into an object
$ curl -X POST -s -D /dev/stderr -d 'a=22&x[b]=33&x[c]=44' \
    http://localhost:6789/urlEncodedBodyExtended | jq . 
logged request /urlEncodedBodyExtended
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 45
ETag: W/"2d-Y1Ve5TUDkX5vmHcgZ4JqR+GLPMk"
Date: Sat, 11 Jul 2020 20:07:00 GMT
Connection: keep-alive

{
   "result" : {
      "a" : "22",
      "x" : {
         "b" : "33",
         "c" : "44"
      }
   }
}

# Handling errors

# specify non-existing URL triggering express's default 404 handler
$ curl -X POST -s -D /dev/stderr http://localhost:6789/nonExistentUrl
logged request /nonExistentUrl
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 154
Date: Sat, 11 Jul 2020 20:08:03 GMT
Connection: keep-alive

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>Cannot POST /nonExistentUrl</pre>
</body>
</html>

# url which creates a synchronous error
# triggering express's default error handler
$ curl -s -D /dev/stderr http://localhost:6789/syncError/
logged request /syncError
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 137
Date: Sat, 11 Jul 2020 20:09:20 GMT
Connection: keep-alive

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>sync error</pre>
</body>
</html>
sync error  #printed on console by express server process
            #Error object would produce a stack trace


# sending a malformed JSON body also results in a synchronous error
# during JSON parsing
$ curl -X POST -s -D /dev/stderr \
       -d '{"a": 22, "b": 33, "xx": 44, malFormed-JSON}' \
       -H 'Content-Type: application/json' \
    http://localhost:6789/json 
logged request /json
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 1118
Date: Tue, 14 Jul 2020 17:53:48 GMT
Connection: keep-alive

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>SyntaxError: Unexpected token m in JSON at position 29<br> &nbsp;...

... STUFF DELETED ...

</body>
</html>
#printed on console from background server process
SyntaxError: Unexpected token m in JSON at position 29
    at JSON.parse (<anonymous>)
    ... STUFF DELETED ...
    at processTicksAndRejections (internal/process/task_queues.js:80:21)

# handler which triggers an async error which express does not
# catch (changing in Express 5).
$ curl -s -D /dev/stderr http://localhost:6789/uncaughtAsyncError
logged request /uncaughtAsyncError
(node:650457) UnhandledPromiseRejectionWarning: uncaught async error
(Use `node --trace-warnings ...` to show where the warning was created)
(node:650457) UnhandledPromiseRejectionWarning: Unhandled promise rejection. This error originated either by throwing inside of an async function without a catch block, or by rejecting a promise which was not handled with .catch(). To terminate the node process on unhandled promise rejection, use the CLI flag `--unhandled-rejections=strict` (see https://nodejs.org/api/cli.html#cli_unhandled_rejections_mode). (rejection id: 1)
(node:650457) [DEP0018] DeprecationWarning: Unhandled promise rejections are deprecated. In the future, promise rejections that are not handled will terminate the Node.js process with a non-zero exit code.

C-c C-c #request left hanging, needed to control-C to get back to shell

# handler catches async error using a promise catch()
$ curl -s -D /dev/stderr http://localhost:6789/promiseCatchAsyncError
logged request /promiseCatchAsyncError
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 154
Date: Sat, 11 Jul 2020 20:10:18 GMT
Connection: keep-alive

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>promise caught asynch error</pre>
</body>
</html>
promise caught asynch error

# async error caught using async-await with try-catch
$ curl -s -D /dev/stderr http://localhost:6789/tryCatchAsyncError
logged request /tryCatchAsyncError
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 156
Date: Sat, 11 Jul 2020 20:10:37 GMT
Connection: keep-alive

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>try-catch caught asynch error</pre>
</body>
</html>
try-catch caught asynch error

# terminate background server process
$ kill 650457
[1]+  Terminated              ./index.mjs

# restart server in background
# Presence of garbageArg makes server use custom 404 and error handlers
$ ./index.mjs garbageArg &
[1] 653718
$ listening on port 6789

# custom handler produces text/plain error
$ curl -X POST -s -D /dev/stderr http://localhost:6789/nonExistentUrl
logged request /nonExistentUrl
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 31
ETag: W/"1f-lP0QMYIT3kLVOQM7dqC72tTCVzg"
Date: Sat, 11 Jul 2020 20:12:08 GMT
Connection: keep-alive

no handler for /nonExistentUrl

# custom handler for sync error
$ curl -X GET -s -D /dev/stderr http://localhost:6789/syncError
logged request /syncError
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 39
ETag: W/"27-Ch9AiXYX92ojK23N6g6U6Uq8xeM"
Date: Sat, 11 Jul 2020 20:13:24 GMT
Connection: keep-alive

custom error for /syncError
sync error

# uncaught async error still hangs request
$ curl -X GET -s -D /dev/stderr http://localhost:6789/uncaughtAsyncError
logged request /uncaughtAsyncError
(node:653718) UnhandledPromiseRejectionWarning: uncaught async error
(Use `node --trace-warnings ...` to show where the warning was created)
(node:653718) UnhandledPromiseRejectionWarning: Unhandled promise rejection. This error originated either by throwing inside of an async function without a catch block, or by rejecting a promise which was not handled with .catch(). To terminate the node process on unhandled promise rejection, use the CLI flag `--unhandled-rejections=strict` (see https://nodejs.org/api/cli.html#cli_unhandled_rejections_mode). (rejection id: 1)
(node:653718) [DEP0018] DeprecationWarning: Unhandled promise rejections are deprecated. In the future, promise rejections that are not handled will terminate the Node.js process with a non-zero exit code.

  C-c C-c  #break out of hung request

# custom error handler for async error caught using promise.catch()  
$ curl -X GET -s -D /dev/stderr http://localhost:6789/promiseCatchAsyncError
logged request /promiseCatchAsyncError
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 69
ETag: W/"45-jmqfm9X3ohwQlzPljrDTIkP/Ow0"
Date: Sat, 11 Jul 2020 20:14:23 GMT
Connection: keep-alive

custom error for /promiseCatchAsyncError
promise caught asynch error

# custom error handler for async error caught using async-await and try-catch.  
$ curl -X GET -s -D /dev/stderr http://localhost:6789/tryCatchAsyncError
logged request /tryCatchAsyncError
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 67
ETag: W/"43-6oBytg2cKLSQeWpYl1Cs11ONzpM"
Date: Sat, 11 Jul 2020 20:14:47 GMT
Connection: keep-alive

custom error for /tryCatchAsyncError
try-catch caught asynch error

# what happens if an error occurs in the error handler?
# request hangs with dangerous looking warnings!!
$ curl  -s -D /dev/stderr http://localhost:6789/errorInErrorHandler
logged request /errorInErrorHandler
(node:1667978) UnhandledPromiseRejectionWarning: error within error handler
  ... STUFF DELETED ...
  C-c C-c  #break out of hanging request

# we should always keep our error handling code so simple that it
# should not fail.  But use a try-catch within the hander if that
# is not possible  
$ curl  -s -D /dev/stderr http://localhost:6789/catchErrorInErrorHandler
logged request /catchErrorInErrorHandler
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 128
ETag: W/"80-Du77k/wW4pxF4d+uegiF1qUO3bg"
Date: Tue, 14 Jul 2020 18:32:44 GMT
Connection: keep-alive

custom error for /catchErrorInErrorHandler
caught error
error within error handler
while handling
try-catch caught asynch error

# terminate background server
$ kill 653718
[1]+  Terminated              ./index.mjs garbageArg
$ 
