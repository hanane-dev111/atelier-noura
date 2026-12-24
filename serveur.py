import uuid
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder=".", static_url_path="")
ORDERS = []


@app.get("/")
def index():
    return send_from_directory(".", "index.html")


@app.post("/api/orders")
def create_order():
    data = request.get_json(force=True) or {}
    items = data.get("items", [])
    phone = str(data.get("phone", "")).strip()
    total = sum(int(i.get("price", 0)) * int(i.get("qty", 1)) for i in items)

    order = {
        "order_id": str(uuid.uuid4())[:8].upper(),
        "currency": "MAD",
        "phone": phone,
        "total": total,
        "items": items,
    }
    ORDERS.append(order)
    return jsonify(order), 201


if __name__ == "__main__":
    app.run(debug=True, port=5001)