# 13강 · Docker에서 첫 컨테이너 실행하기

이 단계는 앞서 작업하던 SQLite 프로젝트에서 이어서 합니다. Windows에서 WSL 2와 Docker Desktop을 준비하고 Docker Desktop이 시작을 마쳤는지 확인합니다. 처음 이미지를 내려받을 때 인터넷이 필요합니다.

```powershell
wsl --version
docker version
docker compose version
docker run --name card-hello hello-world
docker ps -a --filter name=card-hello
docker start -a card-hello
```

`Hello from Docker!`가 출력되면 성공입니다. 이미 `card-hello`가 있는 경우 마지막 명령으로 다시 실행합니다. 프로젝트의 SQLite 카드들은 그대로 남아 있습니다. 다음 강의에서는 `compose.yaml`로 DB 컨테이너를 실행합니다.
