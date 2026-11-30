from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

import store


class LessonIn(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    minutes: int = Field(gt=0, le=1440)
    description: str = Field(min_length=1, max_length=500)


app = FastAPI(title="나의 강의 카드")
templates = Jinja2Templates(directory=Path(__file__).with_name("templates"))
store.prepare()


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        request=request, name="cards.html", context={"lessons": store.read_lessons()}
    )


@app.get("/register")
def register():
    return FileResponse(Path(__file__).with_name("index.html"))


@app.get("/api/lessons")
def list_lessons():
    return store.read_lessons()


@app.post("/api/lessons", status_code=201)
def save_lesson(lesson: LessonIn):
    return store.add_lesson(lesson.model_dump())
