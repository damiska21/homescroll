{ pkgs, lib, config, inputs, ... }:

{
  packages = [ pkgs.python314Packages.requests pkgs.python314Packages.fastapi  pkgs.python314Packages.uv ];

	processes = {
		npm-run-web.exec = "npm run web";
		python-backend = {
			cwd = "./src/app/modules";
			exec = "python rss.py";
		};
	};
}
