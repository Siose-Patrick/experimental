const path = require('path')
const webpack = require('webpack')

const { CleanWebpackPlugin } = require('clean-webpack-plugin')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const ImageMinimizerPlugin = require('image-minimizer-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const TerserPlugin = require('terser-webpack-plugin')

const IS_DEVELOPMENT = process.env.NODE_ENV === 'dev'

const dirApp = path.join(__dirname, 'app')
const dirShared = path.join(__dirname, 'shared')
const dirStyles = path.join(__dirname, 'styles')
const dirNode = 'node_modules'
console.log(dirApp, dirShared, dirStyles)

module.exports = {
  entry: [path.join(dirApp, 'index.js'), path.join(dirStyles, 'index.scss')],

  resolve: {
    modules: [dirApp, dirShared, dirStyles, dirNode]
  },

  plugins: [

    new CleanWebpackPlugin(),

    new webpack.DefinePlugin({
      IS_DEVELOPMENT
    }),

    new CopyWebpackPlugin({
      patterns: [
        {
          from: './shared',
          to: ''
        }
      ]
    }),

    new MiniCssExtractPlugin({
      filename: '[name].css',
      chunkFilename: '[id].css'
    })

    // Remove and use plugin if want to load modules without importing or requiring them
    // new webpack.ProvidePlugin({

    // })
  ],

  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env']
          }
        }
      },

      {
        test: /\.scss$/,
        use: [
          {
            loader: MiniCssExtractPlugin.loader,
            options: {
              publicPath: ''
            }
          },
          {
            // Allows js files to import css files
            loader: 'css-loader'
          },
          {
            // Allows autoprefixes css files for browser support
            loader: 'postcss-loader'
          },
          {
            // compiler for scss files to css
            loader: 'sass-loader'
          }
        ]
      },

      {
        // Allows importation of images without redundant writing of their directories
        test: /\.(jpe?g|png|gif|svg|woff2?|fnt|webp)$/,
        loader: 'file-loader', // No file-loader needed
        generator: {
          filename: '[hash][ext]'
        }
      },

      {
        test: /\.(glsl|frag|vert)$/,
        loader: 'raw-loader',
        exclude: /node_modules/
      },

      {
        test: /\.(glsl|frag|vert)$/,
        loader: 'glslify-loader',
        exclude: /node_modules/
      }
    ]
  },

  optimization: {
    minimize: true,
    minimizer: [
      new TerserPlugin(),
      new ImageMinimizerPlugin({
        minimizer: {
          implementation: ImageMinimizerPlugin.sharpMinify,
          options: {
            encodeOptions: {
              jpeg: {
                // https://sharp.pixelplumbing.com/api-output#jpeg
                quality: 75,
                lossless: false
              },
              webp: {
                // https://sharp.pixelplumbing.com/api-output#webp
                quality: 80,
                lossless: true
              },
              avif: {
                // https://sharp.pixelplumbing.com/api-output#avif
                lossless: true
              },

              // PNG by default sets the quality to 100%, which is same as lossless
              // https://sharp.pixelplumbing.com/api-output#png
              png: {
                quality: 80,
                lossless: false
              },

              // GIF does not support lossless compression at all
              // https://sharp.pixelplumbing.com/api-output#gif
              gif: {}
            }
          }
        },

        loader: true,
        severityError: 'warning', // Don't fail build on image errors
        deleteOriginalAssets: false // Keep originals for debugging
      })
    ]
  }
}
