<?php
require __DIR__.'/common.php';
if($_SERVER['REQUEST_METHOD']!=='GET')respond(405,['message'=>'Method not allowed.']);
$rows=db()->query("SELECT type,name,course,message,rating,created_at FROM submissions WHERE status='approved' ORDER BY id DESC LIMIT 100")->fetchAll(PDO::FETCH_ASSOC);
respond(200,['items'=>$rows]);
