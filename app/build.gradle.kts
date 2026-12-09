plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val versionTag: String = providers.environmentVariable("VERSION_TAG").orNull
    ?.takeIf { it.isNotBlank() } ?: "v0.0.1"

val (versionMajor, versionMinor, versionPatch) = Regex("""^v?(\d+)\.(\d+)\.(\d+)""")
    .find(versionTag)?.destructured?.toList()?.map { it.toInt() }
    ?: error("Invalid version tag '$versionTag', expected vMAJOR.MINOR.PATCH")

android {
    namespace = "id.ulbi.bosschamap"
    compileSdk = 35

    defaultConfig {
        applicationId = "id.ulbi.bosschamap"
        minSdk = 24
        targetSdk = 35
        versionCode = versionMajor * 1_000_000 + versionMinor * 1_000 + versionPatch
        versionName = "$versionMajor.$versionMinor.$versionPatch"
    }

    signingConfigs {
        create("release") {
            val keystoreFile = file(System.getenv("KEYSTORE_PATH") ?: "release.keystore")
            if (keystoreFile.exists()) {
                storeFile = keystoreFile
                storePassword = System.getenv("KEYSTORE_PASSWORD") ?: "bosschamap123"
                keyAlias = System.getenv("KEY_ALIAS") ?: "bosschamap"
                keyPassword = System.getenv("KEY_PASSWORD") ?: "bosschamap123"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val releaseKeystore = file(System.getenv("KEYSTORE_PATH") ?: "release.keystore")
            signingConfig = signingConfigs.getByName(if (releaseKeystore.exists()) "release" else "debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("org.maplibre.gl:android-sdk:11.13.5")
}
