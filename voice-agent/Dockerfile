# LiveKit Cloud agent image (`lk agent create` / `lk agent deploy` build this)
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY agent.py knowledge.md ./
# bake model files (Silero VAD etc.) into the image
RUN python agent.py download-files
CMD ["python", "agent.py", "start"]
