#!/usr/bin/env ruby

require 'socket';

#Return complete HTTP request (including headers and body) to client.
#Does not handle chunked encoding.

abort "usage: #{$0} PORT\n" if ARGV.size != 1 || ARGV[0] !~ /^\d+/

port = ARGV[0].to_i

server = TCPServer.new port
loop do
  client = server.accept   #wait for a client to connect
  req=''
  while line=client.gets   #read headers till empty line
    req += line
    break if line =~ /^\s*$/
  end
  m = req.match(/content-length:\s+(\d+)/i)
  len = m && m[1] && m[1].to_i;
  req += client.read(len) if len

  client.print("HTTP/1.1 200 OK\r\n");
  client.print("Content-Type: text/plain\r\n")
  client.print("Content-Length: #{req.size}\r\n");
  client.print("Connection: close\r\n");
  client.print("\r\n");
  client.print(req);
  client.close
end
