"""
Automated Test Suite for SoundCraft 3D Studio Showcase (/showcase-3d)
"""
import unittest
import app as flask_app


class TestShowcase3DSuite(unittest.TestCase):
    def setUp(self):
        self.client = flask_app.app.test_client()

    def test_showcase_3d_default_renders(self):
        res = self.client.get('/showcase-3d')
        self.assertEqual(res.status_code, 200)
        html = res.data.decode('utf-8')
        self.assertIn('SoundCraft Studio 3D', html)
        self.assertIn('instrument_3d_studio.js', html)
        self.assertIn('INS001', html)
        self.assertIn('INS002', html)
        self.assertIn('INS004', html)
        self.assertIn('INS011', html)
        self.assertIn('INS017', html)

    def test_showcase_3d_query_selects_instrument(self):
        res = self.client.get('/showcase-3d?instrument=INS011')
        self.assertEqual(res.status_code, 200)
        html = res.data.decode('utf-8')
        self.assertIn('"tabla"', html)

    def test_store_and_detail_3d_links(self):
        store_res = self.client.get('/store')
        self.assertEqual(store_res.status_code, 200)
        store_html = store_res.data.decode('utf-8')
        self.assertIn('/showcase-3d', store_html)

        det_guitar = self.client.get('/instrument/INS001')
        self.assertEqual(det_guitar.status_code, 200)
        self.assertIn('Inspect 3D Exploded View', det_guitar.data.decode('utf-8'))

        det_flute = self.client.get('/instrument/INS005')
        self.assertEqual(det_flute.status_code, 200)
        self.assertNotIn('Inspect 3D Exploded View', det_flute.data.decode('utf-8'))

    def test_bundled_real_glb_models_and_textures_served(self):
        assets = [
            '/static/js/instrument_3d_studio.js',
            '/static/models/electric_guitar.glb',
            '/static/models/drum_kit.glb',
            '/static/models/acoustic_guitar/scene.gltf',
            '/static/models/acoustic_guitar/scene.bin',
            '/static/models/grand_piano/scene.gltf',
            '/static/models/grand_piano/scene.bin',
            '/static/models/tabla_textures/Leather_normal.png',
            '/static/models/tabla_textures/Rope1_baseColor.png',
            '/static/models/tabla_textures/Wood1_baseColor.png',
        ]
        for url in assets:
            res = self.client.get(url)
            self.assertEqual(res.status_code, 200, f"Expected HTTP 200 for {url}")
            self.assertGreater(len(res.data), 1000, f"Unexpectedly small asset {url}")
            res.close()

    def test_showcase_route_aliases_no_404(self):
        for route in ['/showcase-3d', '/showcase-3d/', '/customer/showcase-3d', '/customer/showcase-3d/', '/3d-showcase']:
            res = self.client.get(route)
            self.assertEqual(res.status_code, 200, f"Expected 200 for {route}")
        self.assertEqual(self.client.get('/favicon.ico').status_code, 204)


if __name__ == '__main__':
    unittest.main()
