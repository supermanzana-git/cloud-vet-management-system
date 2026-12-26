import base64
import time
import unittest
import uuid

import requests


MS1 = "http://127.0.0.1:8000"
MS2 = "http://127.0.0.1:3000"
MS3 = "http://127.0.0.1:5000"
MS4 = "http://127.0.0.1:8004"


class TestVeterinaryIntegration(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        for url in (MS1, MS2, MS3, MS4):
            deadline = time.monotonic() + 120

            while time.monotonic() < deadline:
                try:
                    if requests.get(url, timeout=3).status_code == 200:
                        break
                except requests.RequestException:
                    pass

                time.sleep(2)
            else:
                raise RuntimeError(f"Service unavailable: {url}")

    def request(self, method, url, expected=200, **kwargs):
        response = requests.request(
            method,
            url,
            timeout=15,
            **kwargs,
        )

        self.assertEqual(
            response.status_code,
            expected,
            f"{method} {url}: {response.text[:500]}",
        )

        return response

    def test_health_checks(self):
        for url in (MS1, MS2, MS3, MS4):
            with self.subTest(service=url):
                self.request("GET", url)

    def test_complete_clinical_workflow(self):
        owner = self.request(
            "POST",
            f"{MS1}/api/propietarios/",
            expected=201,
            json={
                "nombre": "Integration Test Owner",
                "correo": f"{uuid.uuid4().hex}@example.com",
                "telefono": "999999999",
            },
        ).json()

        pet = self.request(
            "POST",
            f"{MS1}/api/mascotas/",
            expected=201,
            json={
                "nombre": "Test Pet",
                "especie": "Canino",
                "raza": "Mestizo",
                "edad": 3,
                "propietario": owner["id"],
            },
        ).json()

        treatment = self.request(
            "POST",
            f"{MS2}/tratamientos",
            expected=201,
            json={
                "nombre": "Integration Test Treatment",
                "descripcion": "Synthetic test data",
            },
        ).json()

        consultation_data = {
            "fecha": "2026-01-01T12:00:00.000Z",
            "motivo": "Integration test",
            "mascotaId": pet["id"],
            "tratamientoIds": [treatment["id"]],
        }

        consultation = self.request(
            "POST",
            f"{MS2}/consultas",
            expected=201,
            json=consultation_data,
        ).json()

        image_bytes = base64.b64decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRkcAAAAASUVORK5CYII="
        )

        image = self.request(
            "POST",
            f"{MS3}/images/upload",
            files={
                "File": ("test.png", image_bytes, "image/png")
            },
            data={
                "ConsultaId": str(consultation["id"])
            },
        ).json()

        downloaded = self.request(
            "GET",
            f"{MS3}/images/{image['id']}",
        )

        self.assertEqual(downloaded.content, image_bytes)

        history = self.request(
            "GET",
            f"{MS4}/historia/{consultation['id']}",
        ).json()

        self.assertEqual(history["consulta"]["id"], consultation["id"])
        self.assertEqual(history["mascota"]["id"], pet["id"])
        self.assertEqual(history["propietario"]["id"], owner["id"])

        self.assertTrue(
            any(item["id"] == image["id"] for item in history["imagenes"])
        )

        self.request(
            "POST",
            f"{MS2}/consultas",
            expected=400,
            json={
                **consultation_data,
                "mascotaId": 2147483647,
            },
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)