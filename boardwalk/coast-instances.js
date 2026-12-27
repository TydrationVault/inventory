/* Three.js r177 — core/InstancedBufferAttribute and objects/InstancedMesh
   The mobile build already contains their renderer support. Reuse the
   same constructors, shader programs and WebGL state across the game.
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

*/
import {BufferAttribute,Mesh,BufferGeometry,DataTexture} from './three.js?v=18a1fb25';
const bounds=new BufferGeometry();bounds.computeBoundingBox();bounds.computeBoundingSphere();
const Box3=bounds.boundingBox.constructor,Sphere=bounds.boundingSphere.constructor;
const Matrix4=Mesh.prototype.matrix?.constructor||new Mesh(bounds).matrix.constructor;
const FloatType=1015,RedFormat=1028;
class InstancedBufferAttribute extends BufferAttribute {
	constructor( array, itemSize, normalized, meshPerAttribute = 1 ) {
		super( array, itemSize, normalized );
		this.isInstancedBufferAttribute = true;
		this.meshPerAttribute = meshPerAttribute;
	}
	copy( source ) {
		super.copy( source );
		this.meshPerAttribute = source.meshPerAttribute;
		return this;
	}
	toJSON() {
		const data = super.toJSON();
		data.meshPerAttribute = this.meshPerAttribute;
		data.isInstancedBufferAttribute = true;
		return data;
	}
}
export { InstancedBufferAttribute };

const _instanceLocalMatrix = /*@__PURE__*/ new Matrix4();
const _instanceWorldMatrix = /*@__PURE__*/ new Matrix4();
const _instanceIntersects = [];
const _box3 = /*@__PURE__*/ new Box3();
const _identity = /*@__PURE__*/ new Matrix4();
const _mesh = /*@__PURE__*/ new Mesh();
const _sphere = /*@__PURE__*/ new Sphere();
class InstancedMesh extends Mesh {
	constructor( geometry, material, count ) {
		super( geometry, material );
		this.isInstancedMesh = true;
		this.instanceMatrix = new InstancedBufferAttribute( new Float32Array( count * 16 ), 16 );
		this.instanceColor = null;
		this.morphTexture = null;
		this.count = count;
		this.boundingBox = null;
		this.boundingSphere = null;
		for ( let i = 0; i < count; i ++ ) {
			this.setMatrixAt( i, _identity );
		}
	}
	computeBoundingBox() {
		const geometry = this.geometry;
		const count = this.count;
		if ( this.boundingBox === null ) {
			this.boundingBox = new Box3();
		}
		if ( geometry.boundingBox === null ) {
			geometry.computeBoundingBox();
		}
		this.boundingBox.makeEmpty();
		for ( let i = 0; i < count; i ++ ) {
			this.getMatrixAt( i, _instanceLocalMatrix );
			_box3.copy( geometry.boundingBox ).applyMatrix4( _instanceLocalMatrix );
			this.boundingBox.union( _box3 );
		}
	}
	computeBoundingSphere() {
		const geometry = this.geometry;
		const count = this.count;
		if ( this.boundingSphere === null ) {
			this.boundingSphere = new Sphere();
		}
		if ( geometry.boundingSphere === null ) {
			geometry.computeBoundingSphere();
		}
		this.boundingSphere.makeEmpty();
		for ( let i = 0; i < count; i ++ ) {
			this.getMatrixAt( i, _instanceLocalMatrix );
			_sphere.copy( geometry.boundingSphere ).applyMatrix4( _instanceLocalMatrix );
			this.boundingSphere.union( _sphere );
		}
	}
	copy( source, recursive ) {
		super.copy( source, recursive );
		this.instanceMatrix.copy( source.instanceMatrix );
		if ( source.morphTexture !== null ) this.morphTexture = source.morphTexture.clone();
		if ( source.instanceColor !== null ) this.instanceColor = source.instanceColor.clone();
		this.count = source.count;
		if ( source.boundingBox !== null ) this.boundingBox = source.boundingBox.clone();
		if ( source.boundingSphere !== null ) this.boundingSphere = source.boundingSphere.clone();
		return this;
	}
	getColorAt( index, color ) {
		color.fromArray( this.instanceColor.array, index * 3 );
	}
	getMatrixAt( index, matrix ) {
		matrix.fromArray( this.instanceMatrix.array, index * 16 );
	}
	getMorphAt( index, object ) {
		const objectInfluences = object.morphTargetInfluences;
		const array = this.morphTexture.source.data.data;
		const len = objectInfluences.length + 1; // All influences + the baseInfluenceSum
		const dataIndex = index * len + 1; // Skip the baseInfluenceSum at the beginning
		for ( let i = 0; i < objectInfluences.length; i ++ ) {
			objectInfluences[ i ] = array[ dataIndex + i ];
		}
	}
	raycast( raycaster, intersects ) {
		const matrixWorld = this.matrixWorld;
		const raycastTimes = this.count;
		_mesh.geometry = this.geometry;
		_mesh.material = this.material;
		if ( _mesh.material === undefined ) return;
		// test with bounding sphere first
		if ( this.boundingSphere === null ) this.computeBoundingSphere();
		_sphere.copy( this.boundingSphere );
		_sphere.applyMatrix4( matrixWorld );
		if ( raycaster.ray.intersectsSphere( _sphere ) === false ) return;
		// now test each instance
		for ( let instanceId = 0; instanceId < raycastTimes; instanceId ++ ) {
			// calculate the world matrix for each instance
			this.getMatrixAt( instanceId, _instanceLocalMatrix );
			_instanceWorldMatrix.multiplyMatrices( matrixWorld, _instanceLocalMatrix );
			// the mesh represents this single instance
			_mesh.matrixWorld = _instanceWorldMatrix;
			_mesh.raycast( raycaster, _instanceIntersects );
			// process the result of raycast
			for ( let i = 0, l = _instanceIntersects.length; i < l; i ++ ) {
				const intersect = _instanceIntersects[ i ];
				intersect.instanceId = instanceId;
				intersect.object = this;
				intersects.push( intersect );
			}
			_instanceIntersects.length = 0;
		}
	}
	setColorAt( index, color ) {
		if ( this.instanceColor === null ) {
			this.instanceColor = new InstancedBufferAttribute( new Float32Array( this.instanceMatrix.count * 3 ).fill( 1 ), 3 );
		}
		color.toArray( this.instanceColor.array, index * 3 );
	}
	setMatrixAt( index, matrix ) {
		matrix.toArray( this.instanceMatrix.array, index * 16 );
	}
	setMorphAt( index, object ) {
		const objectInfluences = object.morphTargetInfluences;
		const len = objectInfluences.length + 1; // morphBaseInfluence + all influences
		if ( this.morphTexture === null ) {
			this.morphTexture = new DataTexture( new Float32Array( len * this.count ), len, this.count, RedFormat, FloatType );
		}
		const array = this.morphTexture.source.data.data;
		let morphInfluencesSum = 0;
		for ( let i = 0; i < objectInfluences.length; i ++ ) {
			morphInfluencesSum += objectInfluences[ i ];
		}
		const morphBaseInfluence = this.geometry.morphTargetsRelative ? 1 : 1 - morphInfluencesSum;
		const dataIndex = len * index;
		array[ dataIndex ] = morphBaseInfluence;
		array.set( objectInfluences, dataIndex + 1 );
	}
	updateMorphTargets() {
	}
	dispose() {
		this.dispatchEvent( { type: 'dispose' } );
		if ( this.morphTexture !== null ) {
			this.morphTexture.dispose();
			this.morphTexture = null;
		}
	}
}
export { InstancedMesh };

