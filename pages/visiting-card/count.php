<?php
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_ORIGIN']??'') !== 'https://dnatechy.com' || file_get_contents('php://input',false,null,0,10)!=='vcard') {http_response_code(403);exit;}
$p='/home/dnatechy/private/card/stats.json';
$f=fopen($p,'r+');
if(!$f || !flock($f,LOCK_EX)){http_response_code(503);exit;}
$x=json_decode(stream_get_contents($f),true);
if(!isset($x['downloads'])){http_response_code(500);exit;}
$x['downloads']++;
$x['updated']=gmdate('c');
rewind($f);ftruncate($f,0);fwrite($f,json_encode($x));fflush($f);fclose($f);
http_response_code(204);
