<?php
require __DIR__.'/common.php';
$action=$_GET['action']??'';$method=$_SERVER['REQUEST_METHOD'];
if($action==='login'&&$method==='POST'){$cfg=getenv('ADMIN_PASSWORD');$d=json_decode(file_get_contents('php://input'),true)?:[];if(!$cfg)respond(503,['message'=>'ADMIN_PASSWORD is not configured on the server.']);if(!isset($d['password'])||!hash_equals($cfg,(string)$d['password']))respond(403,['message'=>'Incorrect password.']);session_regenerate_id(true);$_SESSION['admin']=true;respond(200,['message'=>'Signed in.']);}
if($action==='logout'&&$method==='POST'){$_SESSION=[];session_destroy();respond(200,['message'=>'Signed out.']);}
require_admin();
if($action==='list'&&$method==='GET'){$rows=db()->query("SELECT id,type,name,course,message,rating,created_at FROM submissions WHERE status='pending' ORDER BY id ASC")->fetchAll(PDO::FETCH_ASSOC);respond(200,['items'=>$rows]);}
if($action==='moderate'&&$method==='POST'){$d=json_decode(file_get_contents('php://input'),true)?:[];$id=(int)($d['id']??0);$status=$d['status']??'';if($id<1||!in_array($status,['approved','deleted'],true))respond(422,['message'=>'Invalid moderation action.']);$s=db()->prepare('UPDATE submissions SET status=? WHERE id=?');$s->execute([$status,$id]);respond(200,['message'=>'Submission updated.']);}
respond(404,['message'=>'Unknown action.']);
