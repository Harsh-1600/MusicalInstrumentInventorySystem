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


if __name__ == '__main__':
    unittest.main()
