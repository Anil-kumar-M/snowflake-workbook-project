FROM nginx:1.27-alpine
COPY index.html projects.html /usr/share/nginx/html/
COPY modules/ /usr/share/nginx/html/modules/
COPY assets/ /usr/share/nginx/html/assets/
COPY sql/ /usr/share/nginx/html/sql/
