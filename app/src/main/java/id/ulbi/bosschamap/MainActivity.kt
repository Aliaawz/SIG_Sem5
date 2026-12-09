package id.ulbi.bosschamap

import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style

class MainActivity : AppCompatActivity() {

    private lateinit var mapView: MapView
    private var mapLibreMap: MapLibreMap? = null
    private var useRaster = false

    private val bosschaCenter = LatLng(-6.822807, 107.616577)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        MapLibre.getInstance(this)
        setContentView(R.layout.activity_main)

        val statusText = findViewById<TextView>(R.id.statusText)
        val btnMode = findViewById<Button>(R.id.btnMode)

        mapView = findViewById(R.id.mapView)
        mapView.onCreate(savedInstanceState)
        mapView.getMapAsync { map ->
            mapLibreMap = map
            map.cameraPosition = CameraPosition.Builder()
                .target(bosschaCenter)
                .zoom(16.0)
                .build()
            applyStyle(map, statusText)
        }

        val zoomButtons = mapOf(
            R.id.btnZ14 to 14.0,
            R.id.btnZ15 to 15.0,
            R.id.btnZ16 to 16.0,
            R.id.btnZ17 to 17.0,
        )
        for ((id, zoomLevel) in zoomButtons) {
            findViewById<Button>(id).setOnClickListener {
                mapLibreMap?.animateCamera(
                    CameraUpdateFactory.newCameraPosition(
                        CameraPosition.Builder().target(bosschaCenter).zoom(zoomLevel).build()
                    )
                )
            }
        }

        btnMode.setOnClickListener {
            useRaster = !useRaster
            btnMode.text = if (useRaster) "Vector" else "Raster"
            mapLibreMap?.let { applyStyle(it, statusText) }
        }
    }

    private fun applyStyle(map: MapLibreMap, statusText: TextView) {
        statusText.text = if (useRaster) {
            "BosschaMap · Raster Tiles (.png z14–z17)"
        } else {
            "BosschaMap · Vector Tiles (.pbf z14–z17)"
        }
        map.setStyle(Style.Builder().fromJson(buildStyleJson(useRaster)))
    }

    private fun buildStyleJson(rasterMode: Boolean): String {
        val bounds = "[107.611083984375, -6.828261348825109, 107.6220703125, -6.817352822622136]"
        val activeSource = if (rasterMode) {
            """
            "bosscha-raster": {
              "type": "raster",
              "tiles": ["https://aliaawz.github.io/SIG_Sem5/tiles/raster/{z}/{x}/{y}.png"],
              "tileSize": 256,
              "minzoom": 14,
              "maxzoom": 17,
              "bounds": $bounds
            }
            """.trimIndent()
        } else {
            """
            "bosscha-vector": {
              "type": "vector",
              "tiles": ["https://aliaawz.github.io/SIG_Sem5/tiles/vector/{z}/{x}/{y}.pbf"],
              "minzoom": 14,
              "maxzoom": 17,
              "bounds": $bounds
            }
            """.trimIndent()
        }

        val activeLayers = if (rasterMode) {
            """
            {
              "id": "bosscha-raster-layer",
              "type": "raster",
              "source": "bosscha-raster",
              "paint": { "raster-opacity": 0.85 }
            }
            """.trimIndent()
        } else {
            """
            {
              "id": "vmt-landuse",
              "type": "fill",
              "source": "bosscha-vector",
              "source-layer": "landuse",
              "paint": { "fill-color": "#86efac", "fill-opacity": 0.45 }
            },
            {
              "id": "vmt-roads",
              "type": "line",
              "source": "bosscha-vector",
              "source-layer": "roads",
              "paint": { "line-color": "#334155", "line-width": 2.0 }
            },
            {
              "id": "vmt-buildings",
              "type": "fill",
              "source": "bosscha-vector",
              "source-layer": "buildings",
              "paint": { "fill-color": "#f59e0b", "fill-opacity": 0.75 }
            },
            {
              "id": "vmt-buildings-outline",
              "type": "line",
              "source": "bosscha-vector",
              "source-layer": "buildings",
              "paint": { "line-color": "#92400e", "line-width": 1.0 }
            },
            {
              "id": "vmt-poi",
              "type": "circle",
              "source": "bosscha-vector",
              "source-layer": "poi",
              "paint": {
                "circle-radius": 6.0,
                "circle-color": "#dc2626",
                "circle-stroke-color": "#ffffff",
                "circle-stroke-width": 1.5
              }
            }
            """.trimIndent()
        }

        return """
        {
          "version": 8,
          "sources": {
            "osm": {
              "type": "raster",
              "tiles": ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              "tileSize": 256
            },
            $activeSource
          },
          "layers": [
            { "id": "osm-basemap", "type": "raster", "source": "osm" },
            $activeLayers
          ]
        }
        """.trimIndent()
    }

    override fun onStart() {
        super.onStart()
        mapView.onStart()
    }

    override fun onResume() {
        super.onResume()
        mapView.onResume()
    }

    override fun onPause() {
        super.onPause()
        mapView.onPause()
    }

    override fun onStop() {
        super.onStop()
        mapView.onStop()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        mapView.onSaveInstanceState(outState)
    }

    override fun onLowMemory() {
        super.onLowMemory()
        mapView.onLowMemory()
    }

    override fun onDestroy() {
        super.onDestroy()
        mapView.onDestroy()
    }
}
