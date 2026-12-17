import React from 'react';
import Pref from '/public/pref.js';
import { toast } from 'react-toastify';

const ShortAdd = ({ seriesId, serial, units, pastPN, pastRF, user })=> {
  
  function handleShort(e) {
    e.preventDefault();
    this.goShAdd.disabled = true;
    const partNum = this.partNum.value.trim();
    const refs = this.shRefs.value.trim().toLowerCase()
                  .replace(Pref.listCut, "|").split("|").filter(f=>f);
                  
    const uMulti = units > 1 ? this.shMulti.value : undefined;
    const comm = this.comm.value.trim();
    const where = Session.get('ncWhere') || 'unavailable';
    
    Meteor.call('addShortX', seriesId, partNum, refs, uMulti, serial, where, comm, 
    (error, reply)=>{
      error && console.log(error);
      if(reply) {
        if(user.shFocusReset) {
          document.getElementById('lookup').focus();
        }
        this.partNum.value = '';
        this.shRefs.value = '';
        this.comm.value = '';
        this.goShAdd.disabled = false;
      }else{
        toast.warn("Part Number is already recorded.", {
          position: toast.POSITION.BOTTOM_CENTER,
          autoClose: 5000,
          closeOnClick: false
        });
        this.goShAdd.disabled = false;
      }
    });
  }

	let now = Session.get('ncWhere');
	let lock = now === 'isC0mpl3t3d';
	
  return(
    <form
      className='actionForm'
      onSubmit={(e)=>handleShort(e)}>
      <span>
        <datalist id='pastPNlist'>
          {pastPN.map( (entry)=>{
            return( <option key={entry} value={entry}>{entry}</option> );
          })}
        </datalist>
        <input
          type='text'
          id='partNum'
          list='pastPNlist'
          className='orangeIn up'
          placeholder='13-bC_047'
          disabled={lock}
          autoFocus
          required />
        <label htmlFor='partNum' className='whiteT'>Part Number</label>
      </span>
      <span>
        <datalist id='pastRFlist'>
          {pastRF.map( (entry)=>{
            return( <option key={entry} value={entry}>{entry}</option> );
          })}
        </datalist>
        <input
          type='text'
          id='shRefs'
          list='pastRFlist'
          className='orangeIn up'
          placeholder='R1 R2 R3'
          disabled={lock}
          required />
        <label htmlFor='shRefs' className='whiteT'>{Pref.nonConRef}</label>
      </span>
      {units > 1 &&
        <span>
          <input
            type='number'
            id='shMulti'
            title={`${Pref.shortage} occurs on how many ${Pref.unit}s?`}
            className='orangeIn up'
            pattern='[0-9]*'
            maxLength='4'
            max={units}
            min={1}
            defaultValue={1}
            disabled={lock}
            required />
          <label htmlFor='shMulti' className='whiteT'>{Pref.unit}s</label>
        </span>
      }
      <span>
        <input
          type='text'
          id='comm'
          className='orangeIn'
          placeholder='...'
          disabled={lock} />
        <label htmlFor='shRefs' className='whiteT'>Comments</label>
      </span>
      
      <button
        type='submit'
        id='goShAdd'
        disabled={lock}
        className='smallAction orangeHover bold transparent'
      >{Pref.post}</button>
    </form>
  );
};

export default ShortAdd;