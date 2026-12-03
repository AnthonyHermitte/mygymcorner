warning: in the working copy of '.htaccess', LF will be replaced by CRLF the next time Git touches it
[1mdiff --git a/.htaccess b/.htaccess[m
[1mindex 79eb11c..016da84 100644[m
[1m--- a/.htaccess[m
[1m+++ b/.htaccess[m
[36m@@ -1,10 +1,10 @@[m
 RewriteEngine On[m
 RewriteCond %{HTTP_HOST} ^ylmqpll\.cluster130\.hosting\.ovh\.net$ [NC][m
[31m-RewriteRule ^(.*)$ https://mygymcorner.com/$1 [R=301,L][m
[32m+[m[32mRewriteRule ^(.*)$ https://www.mygymcorner.com/$1 [R=301,L][m
 [m
 RewriteEngine On[m
 RewriteCond %{HTTP_HOST} ^ylmqpll\.cluster130\.hosting\.ovh\.net$ [NC][m
[31m-RewriteRule ^(.*)$ https://mygymcorner.com/$1 [R=301,L][m
[32m+[m[32mRewriteRule ^(.*)$ https://www.mygymcorner.com/$1 [R=301,L][m
 # =====================================================================[m
 # GYMCORNER ??? configuration Apache (h??bergement mutualis?? OVH)[m
 # =====================================================================[m
[36m@@ -12,17 +12,17 @@[m [mRewriteRule ^(.*)$ https://mygymcorner.com/$1 [R=301,L][m
 Options -Indexes[m
 DirectoryIndex index.html[m
 [m
[31m-# ---------- HTTPS force + domaine racine mygymcorner.com ----------[m
[32m+[m[32m# ---------- HTTPS force + domaine principal www.mygymcorner.com ----------[m
 <IfModule mod_rewrite.c>[m
   RewriteEngine On[m
 [m
   # http ??? https[m
   RewriteCond %{HTTPS} !=on[m
   RewriteCond %{HTTP:X-Forwarded-Proto} !https[m
[31m-  RewriteRule ^ https://mygymcorner.com%{REQUEST_URI} [L,R=301][m
[31m-  # www -> mygymcorner.com[m
[31m-  RewriteCond %{HTTP_HOST} ^www\.mygymcorner\.com$ [NC][m
[31m-  RewriteRule ^ https://mygymcorner.com%{REQUEST_URI} [L,R=301][m
[32m+[m[32m  RewriteRule ^ https://www.mygymcorner.com%{REQUEST_URI} [L,R=301][m
[32m+[m[32m  # mygymcorner.com -> www.mygymcorner.com[m
[32m+[m[32m  RewriteCond %{HTTP_HOST} ^mygymcorner\.com$ [NC][m
[32m+[m[32m  RewriteRule ^ https://www.mygymcorner.com%{REQUEST_URI} [L,R=301][m
 [m
   # /index.html ??? /[m
   RewriteCond %{THE_REQUEST} \s/index\.html[\s?] [NC][m
