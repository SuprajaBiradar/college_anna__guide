<?php
require __DIR__ . '/common.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, ['message'=>'Method not allowed.']);
$data=json_decode(file_get_contents('php://input'),true);
if (!is_array($data)) respond(400,['message'=>'Invalid submission.']);
$type=$data['type']??'';$name=trim($data['name']??'');$course=trim($data['course']??'');$message=trim($data['message']??'');
if (!in_array($type,['review','question'],true) || $name==='' || $course==='' || $message==='' || mb_strlen($name)>60 || mb_strlen($message)>1500) respond(422,['message'=>'Please complete all required fields within the allowed length.']);
$rating=null;if($type==='review'){$rating=(int)($data['rating']??0);if($rating<1||$rating>5)respond(422,['message'=>'Please select a valid rating.']);}
$db=db();$stmt=$db->prepare('INSERT INTO submissions(type,name,course,message,rating,status,created_at) VALUES(?,?,?,?,?,?,datetime("now"))');$stmt->execute([$type,$name,$course,$message,$rating,'pending']);
respond(201,['message'=>'Thank you. Your submission has been received and is awaiting administrator review.']);
