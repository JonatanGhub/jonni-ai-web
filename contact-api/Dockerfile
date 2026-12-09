FROM python:3.12-alpine
RUN adduser -D -u 10001 app && mkdir /data && chown app /data
COPY app.py chat.py profile.txt /app/
USER app
EXPOSE 8080
CMD ["python", "-u", "/app/app.py"]
