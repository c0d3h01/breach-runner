ANDROID_HOME ?= $(or $(ANDROID_SDK_ROOT),$(HOME)/Library/Android/sdk)
ADB ?= $(ANDROID_HOME)/platform-tools/adb
export ANDROID_HOME

.PHONY: apk test run clean

apk:
	@bash tools/build-apk.sh

test:
	node --test test/*.js test/*.mjs

run: apk
	"$(ADB)" install -r build/android/BreachRunner.apk
	"$(ADB)" shell am start -n com.c0d3h01.breachrunner/.MainActivity

clean:
	rm -rf build/android

.PHONY: format format-check

FORMATTERS := build/format/node_modules
PRETTIER := $(FORMATTERS)/.bin/prettier

$(PRETTIER):
	npm install --prefix build/format --ignore-scripts --no-audit --no-fund \
		prettier@3.10.3 prettier-plugin-java@2.12.0 @prettier/plugin-xml@3.4.2

format format-check: $(PRETTIER)
	$(PRETTIER) $(if $(filter format,$@),--write,--check) \
		--plugin ./$(FORMATTERS)/prettier-plugin-java/dist/index.mjs \
		--plugin ./$(FORMATTERS)/@prettier/plugin-xml/src/plugin.js \
		'src/**/*.{js,css,html,java,xml}' 'api/**/*.mjs' 'test/*.{js,mjs}' README.md .prettierrc.json
	shfmt $(if $(filter format,$@),-w,-d) tools
