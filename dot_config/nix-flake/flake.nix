{
  description = "Home Manager configuration of atusy";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-unstable";
    nixpkgs-master.url = "github:nixos/nixpkgs/master";
    # Held back for oxlint only; see the comment in pkgs.nix.
    nixpkgs-oxlint.url = "github:nixos/nixpkgs/241313f4e8e508cb9b13278c2b0fa25b9ca27163";
    nix-darwin.url = "github:nix-darwin/nix-darwin/master";
    nix-darwin.inputs.nixpkgs.follows = "nixpkgs";
    nix-mac-app-identity = {
      url = "github:natsukium/nix-mac-app-identity";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    home-manager = {
      url = "github:nix-community/home-manager";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    neovim-nightly-overlay = {
      url = "github:nix-community/neovim-nightly-overlay";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    fenix = {
      url = "github:nix-community/fenix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    brew-nix = {
      url = "github:BatteredBunny/brew-nix";
      inputs.brew-api.follows = "brew-api";
      inputs.nixpkgs.follows = "nixpkgs";
    };
    brew-api = {
      url = "github:BatteredBunny/brew-api";
      flake = false;
    };
    felis = {
      url = "git+https://git.natsukium.com/felis-terminal/felis";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs =
    inputs@{
      self,
      nix-darwin,
      nixpkgs,
      nixpkgs-master,
      nixpkgs-oxlint,
      home-manager,
      ...
    }:
    let
      pkgs = nixpkgs.legacyPackages.${system};
      pkgs-master = nixpkgs-master.legacyPackages.${system};
      pkgs-oxlint = nixpkgs-oxlint.legacyPackages.${system};
      overlays = [
        inputs.neovim-nightly-overlay.overlays.default
        inputs.fenix.overlays.default
        inputs.brew-nix.overlays.default
        # Not inputs.felis.overlays.default, which leaves the revision that the
        # binaries report as "unknown".
        (final: _prev: {
          felis = inputs.felis.packages.${final.stdenv.hostPlatform.system}.felis;
        })
      ];
      darwinConfiguration =
        { pkgs, ... }:
        let
          pkgs2 = import ./pkgs.nix {
            inherit pkgs;
            pkgs-master = pkgs-master;
            pkgs-oxlint = pkgs-oxlint;
          };
        in
        {
          environment.systemPackages = pkgs2.aarch64-darwin;
          system.appIdentity.apps = pkgs2.aarch64-darwin-apps;
          environment.pathsToLink = [ "/share/nix-direnv" ];
          fonts.packages = pkgs2.fonts;
          homebrew = {
            # https://github.com/nix-darwin/nix-darwin/blob/master/modules/homebrew.nix
            enable = true;
            onActivation.autoUpdate = true;
            onActivation.upgrade = true;
            brews = pkgs2.aarch64-darwin-brews;
            casks = pkgs2.aarch64-darwin-casks;
          };

          # Necessary for using flakes on this system.
          nix.settings.experimental-features = "nix-command flakes";

          nix.settings.trusted-users = [
            "root"
            "@admin"
          ];

          system.configurationRevision = self.rev or self.dirtyRev or null;

          # Used for backwards compatibility, please read the changelog before changing.
          # $ darwin-rebuild changelog
          system.stateVersion = 6;

          system.primaryUser = darwinUser;

          # Key-only SSH. KbdInteractiveAuthentication must also be off because
          # macOS sets UsePAM yes, and PAM keyboard-interactive accepts passwords.
          services.openssh.extraConfig = ''
            PasswordAuthentication no
            KbdInteractiveAuthentication no
          '';

          system.defaults.dock = {
            autohide = true;
            autohide-delay = 0.0;
            autohide-time-modifier = 0.5;
          };

          system.defaults.finder = {
            AppleShowAllExtensions = true;
            AppleShowAllFiles = true;
            FXEnableExtensionChangeWarning = false;
            QuitMenuItem = true;
            ShowExternalHardDrivesOnDesktop = true;
            _FXSortFoldersFirst = true;
          };

          system.defaults.trackpad = {
            Clicking = true; # Enable tap to click
            TrackpadRightClick = true; # Enable two-finger tap for right click
          };

          system.defaults.NSGlobalDomain = {
            "com.apple.mouse.tapBehavior" = 1; # Enable tap to click for external trackpads
            "com.apple.swipescrolldirection" = false; # Natural scrolling: false = traditional scroll (reverse for mouse)
          };

          nixpkgs.hostPlatform = "aarch64-darwin";
          nixpkgs.overlays = overlays;
          nixpkgs.config.allowUnfree = true;
        };
      darwinHost = builtins.getEnv "DARWIN_HOST";
      darwinUser = builtins.getEnv "DARWIN_USER";
      system = if darwinHost == "" then "x86_64-linux" else "aarch64-darwin";
    in
    if darwinHost == "" then
      {
        homeConfigurations."atusy" = home-manager.lib.homeManagerConfiguration {
          inherit pkgs;

          modules = [
            {
              nixpkgs.overlays = overlays;
            }
            ./home.nix
          ];

          extraSpecialArgs = {
            pkgs-master = pkgs-master;
            pkgs-oxlint = pkgs-oxlint;
          };
        };
      }
    else
      {
        darwinConfigurations.${darwinHost} = nix-darwin.lib.darwinSystem {
          modules = [
            inputs.nix-mac-app-identity.darwinModules.default
            darwinConfiguration
          ];
        };
      };
}
