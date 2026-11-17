// Subprocess acceptance preload: record and refuse network attempts, including swallowed errors.
import { appendFileSync } from "node:fs"
import http from "node:http"
import https from "node:https"
import http2 from "node:http2"
import net from "node:net"
import tls from "node:tls"
import dns from "node:dns"
import process from "node:process"
import { syncBuiltinESMExports } from "node:module"
import { tmpdir, userInfo } from "node:os"
import { join } from "node:path"

function deny() {
  if (process.env.EXPLICIT_OFFLINE_GUARD_LEDGER) appendFileSync(process.env.EXPLICIT_OFFLINE_GUARD_LEDGER, `${new Error("offline_network_refused").stack}\n`)
  throw new Error("offline_network_refused")
}
Reflect.set(globalThis, "fetch", deny)
http.request = deny
http.get = deny
https.request = deny
https.get = deny
http2.connect = deny
// tsx attempts one parent-process local IPC pipe; it is not an HTTP/TCP allowance.
const pipe = join(tmpdir(), `tsx-${process.geteuid ? process.geteuid() : userInfo().username}`, `${process.ppid}.pipe`)
const tsxPipe = process.platform === "win32" ? `\\\\?\\pipe\\${pipe}` : pipe
const connection = net.createConnection
const socketConnect = net.Socket.prototype.connect
function localPipe(value) {
  return typeof value === "string"
    ? value === tsxPipe
    : Array.isArray(value) ? localPipe(value[0]) : Boolean(value && value.path === tsxPipe)
}
net.connect = net.createConnection = function (...args) {
  if (localPipe(args[0])) return connection.apply(this, args)
  return deny()
}
net.Socket.prototype.connect = function (...args) {
  if (localPipe(args[0])) return socketConnect.apply(this, args)
  return deny()
}
tls.connect = deny
dns.lookup = deny
dns.resolve = deny
syncBuiltinESMExports()
