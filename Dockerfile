FROM nginx:alpine

WORKDIR /usr/share/nginx/html

COPY index.html scripts.html viewer.html 404.html Dhruv.pdf ./
COPY css/ css/
COPY js/ js/
COPY data/ data/
COPY images/ images/
COPY fonts/ fonts/

EXPOSE 80

LABEL name="Dhruv Mistry" \
      email="dhruvmistry2000@gmail.com"

CMD ["nginx", "-g", "daemon off;"]
