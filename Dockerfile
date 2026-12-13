###
FROM nginx:latest

RUN rm -rf /etc/nginx/conf.d/default.conf \
&& rm -rf /usr/share/nginx/html/*

WORKDIR /usr/share/nginx/html

COPY dist/fraud.portal/browser .

# nginx config
COPY app.conf /etc/nginx/conf.d/app.conf

COPY entrypoint.sh /entrypoint.sh

EXPOSE 80 

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]