import React, { Fragment, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import './style.css';
import Pref from '/public/pref.js';
import TideFormLock from '/client/components/tide/TideFormLock';

import NCAdd from '/client/components/riverX/NCAdd';
import NCFlood from '/client/components/riverX/NCFlood';
import ShortAdd from '/client/components/riverX/ShortAdd';

import { addTideArrayDuration } from '/client/utility/WorkTimeCalc.js';
import { CountDownNum, TimeString } from '/client/components/smallUi/ClockString';

const isSupported = typeof window !== 'undefined' && 'documentPictureInPicture' in window;

function useDocumentPiP() {
  const [pipWindow, setPipWindow] = useState(null);
  
  const openPiP = useCallback(async () => {
    if (!isSupported || window.documentPictureInPicture.window) return;
    
    const win = await window.documentPictureInPicture.requestWindow({width:'250',height:'200'});

    // copy in all styles
    [...document.styleSheets].forEach((styleSheet) => {
      const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
      const style = document.createElement('style');
      style.textContent = cssRules;
      win.document.head.appendChild(style);
    });
    
    win.addEventListener('pagehide', () => setPipWindow(null), { once: true });
    setPipWindow(win);
  }, []);

  return { pipWindow, openPiP };
}
function PiPWindow({ pipWindow, children }) {
  return createPortal(children, pipWindow.document.body);
}

const XFormBar = ({ 
  b, srs, item, rapIs, radioactive,
  brancheS, 
  timeOpen, ncTypesCombo, 
  action, showVerifyState, handleVerify, 
  user, canMulti, eng, app, users
})=> {
  
  const [ show, showSet ] = useState('QT');
  
  useEffect( ()=> showSet('QT'), [eng.qtKey]);
    
  const showBatch = b && srs && b.completed === false;
  const showFall = b && !srs && b.completed === false;
  const showItem = srs && item && (item.completed === false || rapIs);
  
  let pnums = [];
  let prefs = [];
  if(srs?.shortfall) {
    for(let s of srs.shortfall) {
      pnums.push(s.partNum);
      prefs.push(s.refs.toString());
    }
  }
  const pastPN = [...new Set( pnums ) ];
  const pastRF = [...new Set( prefs ) ];
  
  const verAuth = Roles.userIsInRole(Meteor.userId(), 'verify');
  const lockOutAll = !timeOpen || !b.live;
  
  const caution = b && b.releases.findIndex( x => 
                    x.type === 'floorRelease' && x.caution !== false) >= 0;
  
  return(
    <div className='darkTheme proActionForm thinScroll'>
      <FormToggles 
        item={item}
        action={action}
        show={show}
        showItem={showItem}
        showBatch={showBatch}
        showFall={showFall}
        showSet={showSet}
        showVerifyState={showVerifyState}
        handleVerify={handleVerify}
        verAuth={verAuth}
        lockOutAll={lockOutAll}
      />
      <div style={{flexGrow: '2'}}>
        <TideFormLock 
          currentLive={timeOpen && b.live} 
          message={true} 
          caution={caution}
          radioactive={radioactive}
          holding={b && b.hold}>
        {lockOutAll ? null 
        : 
          item && showItem ?
            show === 'NC' ?
              <NCAdd
                seriesId={srs._id}
                serial={item.serial}
                units={item.units}
                user={user}
                app={app}
                ncTypesCombo={ncTypesCombo}
                brancheS={brancheS}
              />
            : show === 'S' ?
              <ShortAdd
                seriesId={srs._id}
                serial={item.serial}
                units={item.units}
                pastPN={pastPN}
                pastRF={pastRF}
                user={user}
              />
            : null
        : null
        }
            
        {!lockOutAll && !item && showBatch && show === 'NC' ?
          <NCFlood
            seriesId={srs._id}
            live={b.completed === false}
            user={user}
            app={app}
            ncTypesCombo={ncTypesCombo}
          />
        : null}
        
        <QtStatus 
          inlineBar={timeOpen && show === 'QT'}
          batchData={b} 
          seriesData={srs}
          app={app}
          users={users}
          eng={eng}
          canMulti={canMulti}
        />
        
        </TideFormLock>
      </div>
    </div>
  );
};

export default XFormBar;

const FormToggles = ({ 
  item, action,
  show, showItem, showBatch, showFall,
  showSet,
  showVerifyState,
  handleVerify,
  verAuth, lockOutAll
})=> {
  
  const tgsty = {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gridGap: '0 2px',
    paddingLeft: '5px'
  };
  
  const FirstTg = <ToggleButton
          id='firstselect'
          type='checkbox'
          title='Redo Step'
          check={showVerifyState === true}
          change={()=>handleVerify(null, true)}
          lock={!verAuth} 
          icon='fa-solid fa-check-double fa-fw'
          color='butBlue'
          spec={true}
        />;
        
  const QuoteTg = <ToggleButton
            id='qtStatusSelect'
            type='radio'
            title='Quoted Time'
            check={show === 'QT'}
            change={()=>showSet( 'QT' )}
            icon='fa-solid fa-hourglass-half fa-fw'
            color='butGreen'
          />;
  
  const NonTg = <ToggleButton
            id='ncFormSelect'
            type='radio'
            title={Pref.nonCon}
            check={show === 'NC'}
            change={()=>showSet( 'NC' )}
            icon='fa-solid fa-times fa-fw'
            color='butRed'
          />;
  
  const ShortTg = <ToggleButton
            id='shortFormSelect'
            type='radio'
            title={Pref.shortfall}
            check={show === 'S'}
            change={()=>showSet( 'S' )}
            icon='fa-solid fa-triangle-exclamation fa-fw'
            adj='up-1'
            color='butYellow'
          />;
          
  return(
    <Fragment>
      {!lockOutAll && showItem ?
        <div style={tgsty}>
          {action === 'xBatchBuild' ? null : FirstTg}
          {QuoteTg}
          {NonTg}
          {ShortTg}
        </div>
      : !lockOutAll && !item && showBatch ?
        <div style={tgsty}>
          {QuoteTg}
          {NonTg}
        </div>
      : !lockOutAll && showFall ?
        <div style={tgsty}>
          {QuoteTg}
        </div>
      : null}
    </Fragment>
  );
};

const ToggleButton = ({ 
  id, type, title, 
  check, change, lock, 
  icon, adj, color, spec 
})=> {

  const lblsty = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    transition: 'all 150ms ease-in-out',
    margin: '0 5px',
    fontSize: '30px',
    width: '40px',
    minHeight: '40px',
  };

  const svgsty = {
    width: '30px',
    minHeight: '30px',
    display: 'flex',
    palceItems: 'center'
  };
  
  return(
    <label htmlFor={id} data-tip={title} style={lblsty} className={`taskLink liteTip ${spec ? 'sq' : 'tall'} ${color}`}>
      <input
        type={type}
        id={id}
        name={type === 'radio' ? 'formbarselect' : 'toggleFirst'}
        title={title}
        className='radioIcon'
        checked={check}
        onChange={change}
        disabled={lock}
      /><span key={'icon'+id} style={svgsty}><i className={icon} data-fa-transform={adj || ''}></i></span>
    </label>
  );
};

const QtStatus = ({ inlineBar, batchData, seriesData, app, users, eng, canMulti })=> {
  
  useEffect( ()=> { 
    return () => {
      window.documentPictureInPicture?.window?.close();
    };
  }, [eng.qtKey]);
  
  let qt = app.qtTasks.find( q => q.qtKey === eng.qtKey );
  
  if(!qt) {
    return null;
  }
  
  const bQty = batchData?.quantity || 0;
  const iQty = seriesData ? seriesData.items.length : bQty;
  
  let pr = users.filter( u=> u.engaged && u.engaged.qtKey === eng.qtKey && u.engaged.tName === eng.tName ).length;
  
  let bq = (batchData?.quoteTimeCycles || []).find( q => q[0] === eng.qtKey );
  let unt = bq?.[2] || false;
  let min = bq?.[1] || 0;
  let max = qt.fixed ? min * 60 : unt ? ( (min * bQty) * 60 ) : ( (min * iQty) * 60 );
  
  const bTideThis = batchData.tide.filter( t => t.qtKey === eng.qtKey );
  const tCount = addTideArrayDuration(bTideThis); // rtn in seconds
  const remain = max - tCount;
  
  const sty = {
    fontSize: 'var(--tx1)',
    minHeight: '40px',
    alignItems: 'center',
    justifyContent: 'space-evenly'
  };
  
  const { pipWindow, openPiP } = canMulti ? useDocumentPiP() : [null, null];

  return(
    <Fragment>
      {inlineBar &&
        <div className='actionForm' style={sty}>
          <span className='liteTip line1x noCopy cap centreText' data-tip={qt.subTasks.join(',\n')}>Qt: {qt.qtTask}</span>
          
          <span className='line1x noCopy centreRow centreText gapminC'
            >{TimeString(bq ? bq[1] : 0, 'minutes', 'h:mm')} {`${qt.fixed ? 'per ' + Pref.XBatch : 'per item'}`}</span>
          
          <span className={`line1x noCopy centreRow gapminC`}
          >{bq ? 
            <CountDownNum dur={remain} max={max} peers={pr} /> : 
            <n-num>0:00:00 remaining</n-num>
          }</span>
          
          {canMulti &&
            <button onClick={()=>openPiP()} className='miniAction nLineHover'
            >Popout</button>
          }
        </div>
      }
      {canMulti && pipWindow ? (
        <PiPWindow pipWindow={pipWindow}>
          <div className='colNoWrap centreRow whiteT medBig'>
            <h4 className='centre'>{batchData.batch} Task Time</h4>
            <div className='liteTip line1x noCopy cap centreText vmarginhalf' data-tip={qt.subTasks.join(',\n')}>Qt: {qt.qtTask}</div>
      
            <div className='line1x noCopy centreRow centreText gapminC vmarginhalf'
            >{TimeString(bq ? bq[1] : 0, 'minutes', 'h:mm')} {`${qt.fixed ? 'per ' + Pref.XBatch : 'per item'}`}</div>
      
            <div className='vmarginhalf'><CountDownNum dur={remain} max={max} peers={pr} /></div>
          </div>
        </PiPWindow>
      ) : null}
    </Fragment>
  );
};