import json
import pathlib
import shutil
import subprocess
import unittest

HERE = pathlib.Path(__file__).resolve().parent


@unittest.skipUnless(shutil.which("node"), "needs node")
class FishSpeed(unittest.TestCase):
    """The fish swim at one speed on every screen: the calm one a 60 Hz screen has always shown."""

    @classmethod
    def setUpClass(cls):
        run = subprocess.run(["node", str(HERE / "fish_speed.cjs")], capture_output=True, text=True, check=True)
        cls.result = json.loads(run.stdout)

    def test_same_speed_on_every_screen(self):
        for school, usual in (("intro", 93), ("side", 74)):
            for hz, speed in self.result[school]["speed"].items():
                with self.subTest(school=school, hz=hz):
                    self.assertAlmostEqual(speed, usual, delta=usual * 0.08)

    def test_no_leap_after_a_long_pause(self):
        for school in ("intro", "side"):
            with self.subTest(school=school):
                self.assertLess(self.result[school]["jump"], 15)


if __name__ == "__main__":
    unittest.main()
