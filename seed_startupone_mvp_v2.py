#!/usr/bin/env python3
from __future__ import annotations
import argparse
import random
import sys
from collections import defaultdict
from datetime import datetime, timedelta
import requests

SECTORS = ["Financeiro", "Tecnologia", "Comercial", "RH", "Operações"]
COLLABORATORS = {
    "Financeiro": [("João Martins","Analista Financeiro"),("Marina Souza","Coordenadora Financeira"),("Carlos Menezes","Assistente de Controladoria"),("Fernanda Lima","Analista de FP&A"),("Paula Reis","Analista Contábil"),("Leandro Dias","Assistente Financeiro")],
    "Tecnologia": [("Rafael Costa","Desenvolvedor Back-end"),("Patrícia Alves","Tech Lead"),("Bruno Nogueira","QA"),("Camila Rocha","Product Owner"),("Tiago Moraes","SRE"),("Beatriz Santos","UX Designer")],
    "Comercial": [("Aline Pereira","Executiva de Vendas"),("Diego Barros","Gerente Comercial"),("Vanessa Moura","SDR"),("Lucas Ribeiro","Closer"),("Gabriela Pires","Inside Sales"),("Renan Farias","Executivo de Contas")],
    "RH": [("Bianca Freitas","Analista de RH"),("Priscila Gomes","Business Partner"),("André Teixeira","Analista de Treinamento"),("Larissa Melo","People Analyst"),("Fábio Cunha","Recruiter")],
    "Operações": [("Gustavo Silva","Supervisor Operacional"),("Juliana Castro","Analista de Processos"),("Renato Azevedo","Coordenador de Operações"),("Michele Ramos","Analista de Suporte"),("Eduardo Nunes","Especialista Operacional")]
}
QUESTION_POOL = [
    "Como você está se sentindo nesta semana?",
    "Como está sua rotina de trabalho nos últimos dias?",
    "Você percebe algum fator que impacta seu bem-estar?",
    "Como você avalia sua carga de trabalho recentemente?"
]
LOW_RISK = [
    "A semana foi tranquila e consegui manter o equilíbrio entre entregas e rotina.",
    "Estou bem, com boa energia e conseguindo organizar minhas prioridades.",
    "A rotina está estável e me sinto confortável com o volume de atividades.",
    "Estou motivado e com a sensação de que o trabalho está fluindo bem."
]
MEDIUM_RISK = [
    "Tenho sentido certo desgaste, mas ainda consigo manter minhas tarefas em ordem e estou um pouco cansado.",
    "A rotina está um pouco puxada e em alguns momentos me sinto cansado e desmotivado.",
    "Percebo aumento de demanda e isso já começa a impactar minha energia e meu foco.",
    "Estou um pouco desmotivado com o ritmo recente e com a pressão do time."
]
HIGH_RISK = [
    "Estou cansado, com muita pressão e sem energia para terminar as tarefas.",
    "Tenho sentido muita pressão por prazo e um volume de demandas acima do normal, estou sobrecarregado.",
    "Estou sobrecarregado e exausto com a quantidade de entregas.",
    "Não estou conseguindo desligar do trabalho e me sinto esgotado."
]
CRITICAL_RISK = [
    "Estou esgotado, sem conseguir descansar direito e com sensação constante de sobrecarga e burnout.",
    "A carga de trabalho está insustentável, me sinto ansioso e com forte impacto emocional.",
    "Não estou conseguindo lidar com a pressão, estou exausto e no limite."
]
SECTOR_RISK_PROFILE = {
    "Financeiro": [0.05, 0.25, 0.45, 0.25],
    "Tecnologia": [0.12, 0.33, 0.38, 0.17],
    "Comercial": [0.08, 0.27, 0.43, 0.22],
    "RH": [0.35, 0.40, 0.20, 0.05],
    "Operações": [0.10, 0.25, 0.40, 0.25],
}

def parse_args():
    p = argparse.ArgumentParser()
    p.add_argument("--base-url", default="http://localhost:8080")
    p.add_argument("--days", type=int, default=45)
    p.add_argument("--seed", type=int, default=42)
    return p.parse_args()

def post_json(base_url, path, payload):
    r = requests.post(f"{base_url}{path}", json=payload, timeout=60)
    r.raise_for_status()
    return r.json()

def get_json(base_url, path):
    r = requests.get(f"{base_url}{path}", timeout=60)
    r.raise_for_status()
    return r.json()

def create_sectors(base_url):
    existing = {}
    try:
        for s in get_json(base_url, "/api/sectors"):
            if s.get("name"):
                existing[s["name"]] = s["id"]
    except Exception:
        pass
    ids = {}
    for name in SECTORS:
        if name in existing:
            ids[name] = existing[name]
        else:
            created = post_json(base_url, "/api/sectors", {"name": name})
            ids[name] = created.get("id") or created.get("Id")
    return ids

def create_collaborators(base_url, sector_ids):
    existing = []
    try:
        existing = get_json(base_url, "/api/collaborators")
    except Exception:
        pass
    existing_names = {c.get("name") for c in existing if c.get("name")}
    for sector_name, people in COLLABORATORS.items():
        for name, role in people:
            if name in existing_names:
                continue
            post_json(base_url, "/api/collaborators", {"name": name, "role": role, "sectorId": sector_ids[sector_name]})
    return get_json(base_url, "/api/collaborators")

def choose_text(sector_name):
    bucket = random.choices(["low","medium","high","critical"], weights=SECTOR_RISK_PROFILE[sector_name], k=1)[0]
    if bucket == "low": return random.choice(LOW_RISK)
    if bucket == "medium": return random.choice(MEDIUM_RISK)
    if bucket == "high": return random.choice(HIGH_RISK)
    return random.choice(CRITICAL_RISK)

def update_created_at(checkin_id, created_at):
    try:
        import psycopg
    except Exception:
        return False
    try:
        with psycopg.connect("host=localhost port=5432 dbname=startupone user=postgres password=postgres") as conn:
            with conn.cursor() as cur:
                cur.execute("""
                    SELECT table_name, column_name
                    FROM information_schema.columns
                    WHERE table_schema = 'public'
                """)
                rows = cur.fetchall()
                table_candidates = {}
                for table_name, column_name in rows:
                    table_candidates.setdefault(table_name, set()).add(column_name)
                for table_name, cols in table_candidates.items():
                    cols_lower = {c.lower(): c for c in cols}
                    if "id" in cols_lower and ("createdat" in cols_lower or "created_at" in cols_lower):
                        if "check" in table_name.lower():
                            id_col = cols_lower["id"]
                            created_col = cols_lower.get("createdat") or cols_lower.get("created_at")
                            sql = f'UPDATE "{table_name}" SET "{created_col}" = %s WHERE "{id_col}" = %s'
                            cur.execute(sql, (created_at, checkin_id))
                            conn.commit()
                            return True
    except Exception:
        return False
    return False

def main():
    a = parse_args()
    random.seed(a.seed)
    sectors = create_sectors(a.base_url)
    collaborators = create_collaborators(a.base_url, sectors)
    sectors_list = get_json(a.base_url, "/api/sectors")
    sector_id_to_name = {s["id"]: s["name"] for s in sectors_list}
    total = 0
    by_sector = defaultdict(int)
    start = datetime.utcnow() - timedelta(days=a.days)

    for c in collaborators:
      sector_name = sector_id_to_name.get(c["sectorId"], "Tecnologia")
      quantity = random.randint(8, 14)
      for _ in range(quantity):
        answer = choose_text(sector_name)
        suffix = random.choice(["", " Isso tem afetado meu foco.", " Tenho sentido isso com frequência.", " Acho que o time também está sentindo o mesmo."])
        result = post_json(a.base_url, "/api/checkins", {
            "collaboratorId": c["id"],
            "question": random.choice(QUESTION_POOL),
            "answer": answer + suffix
        })
        cid = result.get("id") or result.get("Id")
        if cid:
            simulated_date = start + timedelta(days=random.randint(0, a.days), hours=random.randint(8, 18), minutes=random.randint(0, 59))
            update_created_at(cid, simulated_date)
        total += 1
        by_sector[sector_name] += 1

    print("Resumo da carga:")
    for sector, qty in sorted(by_sector.items()):
        print(f"- {sector}: {qty} check-ins")
    print(f"Total: {total}")
    print("Opcional para espalhar datas no gráfico: python3 -m pip install requests \"psycopg[binary]\"")

if __name__ == "__main__":
    try:
        main()
    except requests.HTTPError as exc:
        print(f"Erro HTTP: {exc}", file=sys.stderr)
        if exc.response is not None:
            print(exc.response.text, file=sys.stderr)
        raise
