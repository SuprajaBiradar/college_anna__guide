<?php
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS']),'samesite'=>'Strict']);
session_start();
function respond($code,$data){http_response_code($code);echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);exit;}
function db(){static $pdo=null;if($pdo)return $pdo;$dir=dirname(__DIR__).'/data';if(!is_dir($dir))mkdir($dir,0750,true);$pdo=new PDO('sqlite:'.$dir.'/submissions.sqlite');$pdo->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);$pdo->exec('CREATE TABLE IF NOT EXISTS submissions(id INTEGER PRIMARY KEY AUTOINCREMENT,type TEXT NOT NULL,name TEXT NOT NULL,course TEXT NOT NULL,message TEXT NOT NULL,rating INTEGER,status TEXT NOT NULL,created_at TEXT NOT NULL)');return $pdo;}
function require_admin(){if(empty($_SESSION['admin']))respond(401,['message'=>'Please sign in.']);}
