"""
Dataset loading and chunking utilities.
"""

import json
from dataclasses import dataclass
from pathlib import Path


@dataclass
class LawChunk:
    """A single retrievable unit of legal knowledge, ready for embedding."""

    chunk_id: str
    source_id: str
    title: str
    section: str
    category: str
    text: str
    source_name: str
    source_url: str
    chunk_index: int = 0


def load_json_dataset(path: str | Path) -> list[dict]:
    """Loads a single JSON dataset file (a list of law-provision records)."""
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def load_all_datasets(datasets_dir: str | Path) -> list[dict]:
    """Loads and concatenates every `*.json` dataset file in a directory."""
    records: list[dict] = []
    for json_path in sorted(Path(datasets_dir).glob("*.json")):
        records.extend(load_json_dataset(json_path))
    return records


def chunk_text(text: str, chunk_size: int = 800, chunk_overlap: int = 100) -> list[str]:
    """
    Splits `text` into chunks of at most `chunk_size` characters, with
    `chunk_overlap` characters of overlap between consecutive chunks.
    """
    text = text.strip()
    if len(text) <= chunk_size:
        return [text]

    chunks: list[str] = []
    start = 0
    text_length = len(text)

    while start < text_length:
        end = min(start + chunk_size, text_length)

        if end < text_length:
            break_point = text.rfind("\n\n", start, end)
            if break_point == -1:
                break_point = text.rfind(". ", start, end)
            if break_point == -1:
                break_point = text.rfind(" ", start, end)
            if break_point != -1 and break_point > start:
                end = break_point + 1

        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end >= text_length:
            break
        start = max(end - chunk_overlap, start + 1)

    return chunks


def build_chunks_from_records(records: list[dict]) -> list[LawChunk]:
    """Converts raw dataset records into a flat list of `LawChunk` objects ready for embedding."""
    all_chunks: list[LawChunk] = []

    for record in records:
        text_pieces = chunk_text(record["text"])
        for index, piece in enumerate(text_pieces):
            chunk_id = record["id"] if len(text_pieces) == 1 else f"{record['id']}-chunk{index}"
            all_chunks.append(
                LawChunk(
                    chunk_id=chunk_id,
                    source_id=record["id"],
                    title=record.get("title", ""),
                    section=record.get("section", record.get("source_type", "")),
                    category=record.get("category", ""),
                    text=piece,
                    source_name=record.get("source_name", ""),
                    source_url=record.get("source_url", ""),
                    chunk_index=index,
                )
            )

    return all_chunks
